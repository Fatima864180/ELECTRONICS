
from rest_framework import serializers
from .models import Order, OrderItem,Payment
from products.models import Product
from django.db import transaction


class OrderItemInputSerializer(serializers.Serializer):
    product_id = serializers.IntegerField()
    quantity = serializers.IntegerField(min_value=1)
    selected_color = serializers.CharField(
        max_length=50,
        required=False,
        allow_blank=True
    )


class OrderCreateSerializer(serializers.ModelSerializer):

    items = OrderItemInputSerializer(many=True)

    class Meta:
        model = Order
        fields = [
            'customer_name',
            'customer_phone',
            'delivery_address',
            'items',
        ]

    @transaction.atomic
    def create(self, validated_data):

        items_data = validated_data.pop('items')
        total_amount = 0
        products_data = []

        for item in items_data:
            try:
                product = Product.objects.get(
                    id=item['product_id']
                )
            except Product.DoesNotExist:
                raise serializers.ValidationError(
                    "Product not found."
                )

            quantity = item['quantity']

            if quantity > product.stock:
                raise serializers.ValidationError(
                    f"Insufficient stock for {product.name}."
                )

            total_amount += product.price * quantity

            products_data.append({
                'product': product,
                'quantity': quantity,
                'selected_color': item.get('selected_color', ''),
            })

        order = Order.objects.create(
            **validated_data,
            total_amount=total_amount
        )

        for item in products_data:
            product = item['product']

            OrderItem.objects.create(
                order=order,
                product=product,
                product_name=product.name,
                price=product.price,
                quantity=item['quantity'],
                selected_color=item['selected_color'],
            )

        return order


class OrderItemSerializer(serializers.ModelSerializer):

    class Meta:
        model = OrderItem
        fields = [
            'product_name',
            'price',
            'quantity',
            'selected_color',
        ]


class OrderDetailSerializer(serializers.ModelSerializer):

    items = OrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = [
            'id',
            'customer_name',
            'customer_phone',
            'delivery_address',
            'total_amount',
            'status',
            'created_at',
            'items',
        ]



class PaymentSerializer(serializers.ModelSerializer):

    order_id = serializers.IntegerField(source='order.id', read_only=True)
    customer_name = serializers.CharField(
        source='order.customer_name',
        read_only=True
    )
    
    class Meta:
        model = Payment
        fields = [
            'id',
            'order_id',
            'customer_name',
            'amount',
            'currency',
            'transaction_id',
            'provider_reference',
            'status',
            'created_at',
        ]
