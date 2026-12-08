import uuid
import stripe

from decimal import Decimal, ROUND_HALF_UP

from django.conf import settings
from django.shortcuts import get_object_or_404
from rest_framework.permissions import IsAdminUser
from rest_framework import generics, status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
import requests
from .models import Order, Payment
from .serializers import (
    OrderCreateSerializer,
    OrderDetailSerializer,
    PaymentSerializer
)

from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.db import transaction

class OrderCreateAPIView(generics.CreateAPIView):
    queryset = Order.objects.all()
    serializer_class = OrderCreateSerializer
    permission_classes = [AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        order = serializer.save()

        response_serializer = OrderDetailSerializer(order)

        return Response(
            response_serializer.data,
            status=status.HTTP_201_CREATED
        )



class OrderListAPIView(generics.ListAPIView):
    queryset = Order.objects.prefetch_related('items').order_by('-created_at')
    serializer_class = OrderDetailSerializer
    permission_classes = [IsAdminUser]



class PaymentListAPIView(generics.ListAPIView):
    queryset = Payment.objects.select_related('order').order_by('-created_at')
    serializer_class = PaymentSerializer
    permission_classes = [AllowAny]

class OrderDetailAPIView(generics.RetrieveAPIView):
    queryset = Order.objects.prefetch_related('items')
    serializer_class = OrderDetailSerializer
    permission_classes = [IsAdminUser]



class StripeCheckoutAPIView(APIView):
    permission_classes = [AllowAny]

    def post(self, request, pk):
        order = get_object_or_404(Order, pk=pk)

        # Vérifier le statut de la commande
        if order.status in ['completed', 'cancelled']:
            return Response(
                {'error': 'Cette commande ne peut pas être payée.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if order.payments.filter(status='successful').exists():
            return Response(
                {'error': 'Cette commande est déjà payée.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not settings.STRIPE_SECRET_KEY:
            return Response(
                {'error': 'Clé secrète Stripe manquante.'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

# Conversion MRU vers USD (taux fictif de test)
        rate = Decimal(
            str(settings.STRIPE_TEST_MRU_TO_USD_RATE)
        )

        amount_usd = (
            order.total_amount * rate
        ).quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)

        amount_cents = int(amount_usd * 100)

        if amount_cents <= 0:
            return Response(
                {'error': 'Montant invalide.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Créer le paiement dans PostgreSQL
        payment = Payment.objects.create(
            order=order,
            amount=amount_usd,
            currency='USD',
            transaction_id=f"STRIPE-{uuid.uuid4().hex.upper()}",
            status='pending'
        )

        try:
            stripe.api_key = settings.STRIPE_SECRET_KEY

            session = stripe.checkout.Session.create(
                mode='payment',
                
                line_items=[{
                    'price_data': {
                        'currency': 'usd',
                        'product_data': {
                            'name': f'Commande #{order.id}',
                        },
                        'unit_amount': amount_cents,
                    },
                    'quantity': 1,
                }],
                metadata={
                    'order_id': str(order.id),
                    'payment_id': str(payment.id),
                },
                success_url=f'http://localhost:5173/payment/success?session_id={{CHECKOUT_SESSION_ID}}&order_id={order.id}',
                cancel_url='http://localhost:5173/payment/cancel',
            )

            payment.provider_reference = session.id
            payment.save(update_fields=['provider_reference'])

            return Response({
                'checkout_url': session.url,
                'payment_id': payment.id,
                'order_id': order.id,
                'currency': 'USD',
                'amount': str(amount_usd),
                'status': payment.status,
            }, status=status.HTTP_201_CREATED)

        except stripe.StripeError as e:
            payment.status = 'failed'
            payment.save(update_fields=['status'])

            return Response(
                {'error': str(e)},
                status=status.HTTP_502_BAD_GATEWAY
            )

@csrf_exempt
def stripe_webhook(request):

    if request.method != 'POST':
        return JsonResponse(
            {'error': 'Method not allowed'},
            status=405
        )

    payload = request.body
    sig_header = request.META.get('HTTP_STRIPE_SIGNATURE')
    endpoint_secret = settings.STRIPE_WEBHOOK_SECRET

    try:
        event = stripe.Webhook.construct_event(
            payload,
            sig_header,
            endpoint_secret
        )

    except ValueError:
        return JsonResponse(
            {'error': 'Invalid payload'},
            status=400
        )

    except stripe.error.SignatureVerificationError:
        return JsonResponse(
            {'error': 'Invalid signature'},
            status=400
        )

    # Traiter uniquement les paiements Checkout terminés
    if event['type'] == 'checkout.session.completed':

        session = event['data']['object'].to_dict()

        # Vérifier que Stripe confirme le paiement
        if session.get('payment_status') != 'paid':
            return JsonResponse({'status': 'Payment not completed'})

        payment_id = session.get('metadata', {}).get('payment_id')
        order_id = session.get('metadata', {}).get('order_id')

        if not payment_id or not order_id:
            return JsonResponse(
                {'error': 'Missing metadata'},
                status=400
            )

        try:
            with transaction.atomic():

                payment = Payment.objects.select_for_update().get(
                    id=payment_id,
                    order_id=order_id
                )

                # Vérifier le montant et la devise
                expected_amount = int(
                    payment.amount * Decimal('100')
                )

                if (
                    session.get('amount_total') != expected_amount
                    or session.get('currency') != payment.currency.lower()
                ):
                    return JsonResponse(
                        {'error': 'Amount or currency mismatch'},
                        status=400
                    )

                # Éviter de traiter deux fois le même paiement
                if payment.status != 'successful':

                    payment.status = 'successful'
                    payment.save(update_fields=['status'])

                    order = payment.order
                    order.status = 'completed'
                    order.save(update_fields=['status'])

        except Payment.DoesNotExist:
            return JsonResponse(
                {'error': 'Payment not found'},
                status=404
            )

    return JsonResponse({'status': 'success'})




class GimtelPaymentAPIView(APIView):
    permission_classes = [AllowAny]

    def post(self, request, pk):
        order = get_object_or_404(Order, pk=pk)

        # Vérifier la commande
        if order.status in ['completed', 'cancelled']:
            return Response(
                {'error': 'Cette commande ne peut pas être payée.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if order.payments.filter(status='successful').exists():
            return Response(
                {'error': 'Cette commande est déjà payée.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Vérifier les clés GIMTEL
        if not settings.GIMTEL_API_KEY or not settings.GIMTEL_API_SECRET:
            return Response(
                {'error': 'Configuration GIMTEL manquante.'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

        # Réutiliser un paiement GIMTEL en attente
        payment = order.payments.filter(
            transaction_id__startswith='GIMTEL-',
            status='pending'
        ).first()

        if not payment:
            payment = Payment.objects.create(
                order=order,
                amount=order.total_amount,
                currency='MRU',
                transaction_id=f"GIMTEL-{uuid.uuid4().hex.upper()}",
                status='pending'
            )

        merchant_reference = f"CMD-{order.id}"
        idempotency_key = f"gimtel-order-{order.id}-v1"

        payload = {
            'amount': str(order.total_amount),
            'currency': 'MRU',
            'merchant_reference': merchant_reference,
            'description': f'Commande #{order.id}',
            'return_url': settings.GIMTEL_RETURN_URL,
            'callback_url': settings.GIMTEL_CALLBACK_URL,
            'metadata': {
                'order_id': str(order.id),
                'payment_id': str(payment.id)
            }
        }

        headers = {
            'X-Api-Key': settings.GIMTEL_API_KEY,
            'X-Api-Secret': settings.GIMTEL_API_SECRET,
            'Idempotency-Key': idempotency_key,
            'Content-Type': 'application/json'
        }

        try:
            response = requests.post(
                f"{settings.GIMTEL_BASE_URL.rstrip('/')}/payments/",
                json=payload,
                headers=headers,
                timeout=30
            )

            data = response.json()

            if response.status_code != 201:
                return Response(
                    {
                        'error': 'GIMTEL a refusé la demande.',
                        'details': data
                    },
                    status=status.HTTP_502_BAD_GATEWAY
                )

            checkout_url = data.get('checkout_url')

            if not checkout_url:
                return Response(
                    {'error': 'GIMTEL n’a pas retourné checkout_url.'},
                    status=status.HTTP_502_BAD_GATEWAY
                )

            return Response({
                'checkout_url': checkout_url,
                'payment_id': payment.id,
                'order_id': order.id,
                'currency': 'MRU',
                'amount': str(order.total_amount),
                'status': 'pending'
            }, status=status.HTTP_201_CREATED)

        except requests.RequestException:
            return Response(
                {'error': 'Impossible de contacter GIMTEL pour le moment.'},
                status=status.HTTP_502_BAD_GATEWAY
            )

        except ValueError:
            return Response(
                {'error': 'Réponse JSON invalide reçue de GIMTEL.'},
                status=status.HTTP_502_BAD_GATEWAY
            )
