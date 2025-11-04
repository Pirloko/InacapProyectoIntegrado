
from django.contrib import admin
from django.urls import path, include
from rest_framework_simplejwt.views import TokenRefreshView
from medicina import views

urlpatterns = [
    path('admin/', admin.site.urls),
    
    # Autenticación
    path('api/auth/login/', views.CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('api/auth/registro/', views.registro_usuario, name='registro_usuario'),
    
    # Usuarios
    path('api/usuarios/', views.usuario_list, name='usuario_list'),
    path('api/usuarios/<int:id>/', views.usuario_detail, name='usuario_detail'),
    
    # Fichas Médicas
    path('api/fichas/', views.ficha_medica_list, name='ficha_medica_list'),
    path('api/fichas/<int:id_ficha>/', views.ficha_medica_detail, name='ficha_medica_detail'),
    path('api/fichas/<int:id_ficha>/signos-vitales/', views.signos_vitales_create, name='signos_vitales_create'),
    
    # Auditoría
    path('api/auditoria/', views.auditoria_list, name='auditoria_list'),
    
    # Dashboard y Reportes
    path('api/dashboard/', views.dashboard_estadisticas, name='dashboard_estadisticas'),
    path('api/reportes/fichas/', views.reporte_fichas, name='reporte_fichas'),
    path('api/reportes/auditoria/', views.reporte_auditoria, name='reporte_auditoria'),
]
