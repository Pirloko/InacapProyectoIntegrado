from django.db import models
from django.contrib.auth.models import AbstractUser
from django.utils import timezone

# Roles del sistema según el informe
ROL_CHOICES = [
    ('ADMIN', 'Administrador'),
    ('DOCTOR', 'Doctor'),
    ('TENS', 'TENS'),
    ('PARAMEDICO', 'Paramédico'),
]

# Prioridad de la ficha médica
PRIORIDAD_CHOICES = [
    ('BAJA', 'Baja'),
    ('MEDIA', 'Media'),
    ('ALTA', 'Alta'),
    ('CRITICA', 'Crítica'),
]

# Tipo de acción en auditoría
ACCION_CHOICES = [
    ('CREAR', 'Crear'),
    ('EDITAR', 'Editar'),
    ('ELIMINAR', 'Eliminar'),
    ('VISUALIZAR', 'Visualizar'),
    ('LOGIN', 'Iniciar Sesión'),
    ('LOGOUT', 'Cerrar Sesión'),
    ('EXPORTAR', 'Exportar'),
]


class Usuario(AbstractUser):
    """Modelo de usuario personalizado con roles según el informe"""
    rut = models.CharField(max_length=12, unique=True, null=True, blank=True)
    rol = models.CharField(max_length=20, choices=ROL_CHOICES, default='PARAMEDICO')
    telefono = models.CharField(max_length=20, null=True, blank=True)
    correo_institucional = models.EmailField(null=True, blank=True)
    activo = models.BooleanField(default=True)
    fecha_creacion = models.DateTimeField(auto_now_add=True)
    fecha_actualizacion = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.username} - {self.get_rol_display()}"

    class Meta:
        verbose_name = 'Usuario'
        verbose_name_plural = 'Usuarios'
        db_table = 'usuarios'


class FichaMedica(models.Model):
    """Modelo de ficha médica según requerimientos del informe"""
    id_ficha = models.AutoField(primary_key=True)
    rut_paciente = models.CharField(max_length=12)
    nombre_paciente = models.CharField(max_length=200)
    edad = models.IntegerField()
    sexo = models.CharField(max_length=1, choices=[('M', 'Masculino'), ('F', 'Femenino'), ('O', 'Otro')])
    direccion = models.CharField(max_length=300, null=True, blank=True)
    telefono_paciente = models.CharField(max_length=20, null=True, blank=True)
    diagnostico = models.TextField(null=True, blank=True)
    tratamientos = models.TextField(null=True, blank=True, help_text="Tratamientos indicados por el doctor")
    insumos_requeridos = models.TextField(null=True, blank=True, help_text="Insumos a preparar antes de la llegada")
    observaciones = models.TextField(null=True, blank=True)
    prioridad = models.CharField(max_length=10, choices=PRIORIDAD_CHOICES, default='MEDIA')
    
    # Relaciones
    usuario_creador = models.ForeignKey(Usuario, on_delete=models.SET_NULL, null=True, related_name='fichas_creadas')
    medico_tratante = models.ForeignKey(Usuario, on_delete=models.SET_NULL, null=True, blank=True, related_name='fichas_atendidas')
    
    # Timestamps
    fecha_creacion = models.DateTimeField(auto_now_add=True)
    fecha_actualizacion = models.DateTimeField(auto_now=True)
    fecha_atencion = models.DateTimeField(null=True, blank=True)
    
    # Estado
    activa = models.BooleanField(default=True)
    sincronizada = models.BooleanField(default=False)  # Para modo offline

    def __str__(self):
        return f"Ficha {self.id_ficha} - {self.nombre_paciente} ({self.rut_paciente})"

    class Meta:
        verbose_name = 'Ficha Médica'
        verbose_name_plural = 'Fichas Médicas'
        db_table = 'fichas_medicas'
        ordering = ['-fecha_creacion']


class SignosVitales(models.Model):
    """Signos vitales del paciente asociados a una ficha médica"""
    id = models.AutoField(primary_key=True)
    ficha_medica = models.ForeignKey(FichaMedica, on_delete=models.CASCADE, related_name='signos_vitales')
    presion_arterial_sistolica = models.IntegerField(null=True, blank=True)
    presion_arterial_diastolica = models.IntegerField(null=True, blank=True)
    frecuencia_cardiaca = models.IntegerField(null=True, blank=True)
    frecuencia_respiratoria = models.IntegerField(null=True, blank=True)
    temperatura = models.DecimalField(max_digits=4, decimal_places=2, null=True, blank=True)
    saturacion_oxigeno = models.IntegerField(null=True, blank=True)
    glucosa = models.IntegerField(null=True, blank=True)
    observaciones = models.TextField(null=True, blank=True)
    fecha_registro = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Signos Vitales - Ficha {self.ficha_medica.id_ficha}"

    class Meta:
        verbose_name = 'Signos Vitales'
        verbose_name_plural = 'Signos Vitales'
        db_table = 'signos_vitales'
        ordering = ['-fecha_registro']


class Auditoria(models.Model):
    """Sistema de auditoría para trazabilidad según requerimientos del informe"""
    id = models.AutoField(primary_key=True)
    usuario = models.ForeignKey(Usuario, on_delete=models.SET_NULL, null=True, related_name='acciones_auditoria')
    accion = models.CharField(max_length=20, choices=ACCION_CHOICES)
    entidad = models.CharField(max_length=50)  # FichaMedica, Usuario, etc.
    id_entidad = models.IntegerField(null=True, blank=True)
    descripcion = models.TextField(null=True, blank=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.TextField(null=True, blank=True)
    fecha_hora = models.DateTimeField(auto_now_add=True)
    datos_antes = models.JSONField(null=True, blank=True)  # Datos antes de la modificación
    datos_despues = models.JSONField(null=True, blank=True)  # Datos después de la modificación

    def __str__(self):
        return f"{self.usuario} - {self.get_accion_display()} - {self.entidad} - {self.fecha_hora}"

    class Meta:
        verbose_name = 'Auditoría'
        verbose_name_plural = 'Auditorías'
        db_table = 'auditoria'
        ordering = ['-fecha_hora']