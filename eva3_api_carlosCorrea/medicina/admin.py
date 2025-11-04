
from django.contrib import admin
from medicina.models import Usuario, FichaMedica, SignosVitales, Auditoria

@admin.register(Usuario)
class UsuarioAdmin(admin.ModelAdmin):
    list_display = ['username', 'email', 'rut', 'rol', 'activo', 'fecha_creacion']
    list_filter = ['rol', 'activo', 'fecha_creacion']
    search_fields = ['username', 'email', 'rut']
    readonly_fields = ['fecha_creacion', 'fecha_actualizacion']

@admin.register(FichaMedica)
class FichaMedicaAdmin(admin.ModelAdmin):
    list_display = ['id_ficha', 'nombre_paciente', 'rut_paciente', 'prioridad', 'usuario_creador', 'fecha_creacion', 'activa']
    list_filter = ['prioridad', 'activa', 'fecha_creacion', 'sexo']
    search_fields = ['nombre_paciente', 'rut_paciente', 'id_ficha']
    readonly_fields = ['fecha_creacion', 'fecha_actualizacion']
    date_hierarchy = 'fecha_creacion'

@admin.register(SignosVitales)
class SignosVitalesAdmin(admin.ModelAdmin):
    list_display = ['id', 'ficha_medica', 'frecuencia_cardiaca', 'temperatura', 'saturacion_oxigeno', 'fecha_registro']
    list_filter = ['fecha_registro']
    search_fields = ['ficha_medica__nombre_paciente', 'ficha_medica__rut_paciente']
    readonly_fields = ['fecha_registro']

@admin.register(Auditoria)
class AuditoriaAdmin(admin.ModelAdmin):
    list_display = ['id', 'usuario', 'accion', 'entidad', 'id_entidad', 'fecha_hora', 'ip_address']
    list_filter = ['accion', 'entidad', 'fecha_hora']
    search_fields = ['usuario__username', 'descripcion']
    readonly_fields = ['usuario', 'accion', 'entidad', 'id_entidad', 'descripcion', 'ip_address', 'user_agent', 'fecha_hora', 'datos_antes', 'datos_despues']
    date_hierarchy = 'fecha_hora'
    
    def has_add_permission(self, request):
        return False  # No permitir crear registros manualmente
    
    def has_change_permission(self, request, obj=None):
        return False  # No permitir editar registros de auditoría