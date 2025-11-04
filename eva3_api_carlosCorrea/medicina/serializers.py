from rest_framework import serializers
from medicina.models import Usuario, FichaMedica, SignosVitales, Auditoria

class UsuarioSerializer(serializers.ModelSerializer):
    class Meta:
        model = Usuario
        fields = ['id', 'username', 'email', 'rut', 'rol', 'telefono', 'correo_institucional', 'activo', 'fecha_creacion', 'first_name', 'last_name']
        read_only_fields = ['id', 'fecha_creacion']
        extra_kwargs = {
            'password': {'write_only': True}
        }

class SignosVitalesSerializer(serializers.ModelSerializer):
    class Meta:
        model = SignosVitales
        fields = "__all__"
        read_only_fields = ['fecha_registro']

class FichaMedicaSerializer(serializers.ModelSerializer):
    signos_vitales = SignosVitalesSerializer(many=True, read_only=True)
    usuario_creador_nombre = serializers.CharField(source='usuario_creador.username', read_only=True)
    medico_tratante_nombre = serializers.CharField(source='medico_tratante.username', read_only=True, allow_null=True)
    
    class Meta:
        model = FichaMedica
        fields = "__all__"
        read_only_fields = ['id_ficha', 'fecha_creacion', 'fecha_actualizacion']

class FichaMedicaCreateSerializer(serializers.ModelSerializer):
    """Serializer para creación de fichas médicas sin relaciones anidadas"""
    class Meta:
        model = FichaMedica
        fields = ['rut_paciente', 'nombre_paciente', 'edad', 'sexo', 'direccion', 
                  'telefono_paciente', 'diagnostico', 'tratamientos', 'insumos_requeridos', 
                  'observaciones', 'prioridad']

class AuditoriaSerializer(serializers.ModelSerializer):
    usuario_nombre = serializers.CharField(source='usuario.username', read_only=True, allow_null=True)
    
    class Meta:
        model = Auditoria
        fields = "__all__"
        read_only_fields = ['fecha_hora']
