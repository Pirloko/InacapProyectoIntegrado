from medicina.models import Auditoria, Usuario
from django.utils import timezone

def registrar_auditoria(usuario, accion, entidad, id_entidad=None, descripcion=None, 
                       request=None, datos_antes=None, datos_despues=None):
    """
    Función utilitaria para registrar acciones en el sistema de auditoría
    según requerimientos del informe
    """
    try:
        ip_address = None
        user_agent = None
        
        if request:
            # Obtener IP del cliente
            x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
            if x_forwarded_for:
                ip_address = x_forwarded_for.split(',')[0]
            else:
                ip_address = request.META.get('REMOTE_ADDR')
            
            # Obtener user agent
            user_agent = request.META.get('HTTP_USER_AGENT', '')
        
        # Crear registro de auditoría
        Auditoria.objects.create(
            usuario=usuario,
            accion=accion,
            entidad=entidad,
            id_entidad=id_entidad,
            descripcion=descripcion,
            ip_address=ip_address,
            user_agent=user_agent,
            datos_antes=datos_antes,
            datos_despues=datos_despues
        )
    except Exception as e:
        # En caso de error, no interrumpir el flujo principal
        print(f"Error al registrar auditoría: {str(e)}")

