from django.contrib import admin
from .models import Product, ProductColor, ProductImage


class ProductColorInline(admin.TabularInline):
    model = ProductColor
    extra = 1


class ProductImageInline(admin.TabularInline):
    model = ProductImage
    extra = 1


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ('name', 'price', 'stock', 'rating', 'review_count')
    inlines = [ProductColorInline, ProductImageInline]