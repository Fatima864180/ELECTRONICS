
from django.urls import path
from .views import (
    RegisterAPIView,
    CurrentUserAPIView,
    EmailLoginAPIView,
)
from rest_framework_simplejwt.views import TokenRefreshView

urlpatterns = [
    path('register/', RegisterAPIView.as_view(), name='register'),

    path('login/', EmailLoginAPIView.as_view(), name='login'),

    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),

    path('me/', CurrentUserAPIView.as_view(), name='current-user'),
]
