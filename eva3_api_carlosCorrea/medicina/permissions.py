from rest_framework import permissions

class IsAdminOrDoctor(permissions.BasePermission):
    """Permiso para Administradores y Doctores"""
    def has_permission(self, request, view):
        if request.user.is_authenticated:
            return request.user.rol in ['ADMIN', 'DOCTOR']
        return False

class IsAdmin(permissions.BasePermission):
    """Permiso solo para Administradores"""
    def has_permission(self, request, view):
        if request.user.is_authenticated:
            return request.user.rol == 'ADMIN'
        return False

class IsAdminOrTensOrParamedico(permissions.BasePermission):
    """Permiso para crear fichas médicas"""
    def has_permission(self, request, view):
        if request.user.is_authenticated:
            return request.user.rol in ['ADMIN', 'TENS', 'PARAMEDICO']
        return False

class CanEditFicha(permissions.BasePermission):
    """Permiso para editar fichas médicas - Solo Doctores y Administradores pueden modificar diagnósticos"""
    def has_object_permission(self, request, view, obj):
        if request.user.rol == 'ADMIN':
            return True
        if request.user.rol == 'DOCTOR':
            return True
        # TENS puede editar TODAS las fichas (especialmente las de paramédicos)
        if request.user.rol == 'TENS':
            return True
        # Paramédicos pueden editar TODAS sus propias fichas (sin restricción de diagnóstico)
        if request.user.rol == 'PARAMEDICO':
            if obj.usuario_creador == request.user:
                return True
        return False

