
from django.urls import path

from .views import (
    OrderCreateAPIView,
    OrderDetailAPIView,
    OrderListAPIView,
    StripeCheckoutAPIView,
    stripe_webhook,
    GimtelPaymentAPIView,
    PaymentListAPIView
)

urlpatterns = [
    path('', OrderCreateAPIView.as_view(), name='order-create'),
    path('<int:pk>/', OrderDetailAPIView.as_view(), name='order-detail'),
    path('all/', OrderListAPIView.as_view(), name='order-list'),
    path('payments/', PaymentListAPIView.as_view(), name='payment-list'),
    path(
        '<int:pk>/stripe-checkout/',
        StripeCheckoutAPIView.as_view(),
        name='stripe-checkout'
    ),
    path('stripe/webhook/', stripe_webhook, name='stripe-webhook'),
    path(
    '<int:pk>/gimtel-checkout/',
    GimtelPaymentAPIView.as_view(),
    name='gimtel-checkout'
),
]
