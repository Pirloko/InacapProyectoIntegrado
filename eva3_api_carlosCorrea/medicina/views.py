from django.shortcuts import render
from django.http import JsonResponse
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework import status, serializers
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from django.contrib.auth import authenticate
from medicina.models import Usuario, FichaMedica, SignosVitales, Auditoria
from medicina.serializers import UsuarioSerializer, FichaMedicaSerializer, FichaMedicaCreateSerializer, SignosVitalesSerializer, AuditoriaSerializer
from medicina.utils import registrar_auditoria
from medicina.permissions import IsAdmin, IsAdminOrDoctor, IsAdminOrTensOrParamedico, CanEditFicha
from django.db.models import Q, Count
from django.utils import timezone


# ========== AUTENTICACIÓN ==========

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    """Serializer personalizado para incluir información del usuario en el token"""
    def validate(self, attrs):
        data = super().validate(attrs)
        
        # Verificar si el usuario está activo
        if not self.user.activo:
            raise serializers.ValidationError("Usuario desactivado")
        
        # Agregar información del usuario
        data['user'] = {
            'id': self.user.id,
            'username': self.user.username,
            'email': self.user.email,
            'rol': self.user.rol,
            'rut': self.user.rut,
        }
        
        # Registrar login en auditoría
        registrar_auditoria(
            usuario=self.user,
            accion='LOGIN',
            entidad='Usuario',
            id_entidad=self.user.id,
            descripcion=f"Usuario {self.user.username} inició sesión",
            request=self.context.get('request')
        )
        
        return data

class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer


@api_view(['POST'])
@permission_classes([AllowAny])
def registro_usuario(request):
    """Registro de nuevos usuarios - Solo administradores"""
    # Esta vista debe ser protegida, pero se permite AllowAny para el registro inicial
    # En producción, solo los administradores deben poder crear usuarios
    
    seria = UsuarioSerializer(data=request.data)
    if seria.is_valid():
        usuario = seria.save()
        usuario.set_password(request.data.get('password'))
        usuario.activo = True
        usuario.save()
        
        registrar_auditoria(
            usuario=usuario,
            accion='CREAR',
            entidad='Usuario',
            id_entidad=usuario.id,
            descripcion=f"Usuario {usuario.username} creado",
            request=request
        )
        
        return Response(seria.data, status=status.HTTP_201_CREATED)
    return Response(seria.errors, status=status.HTTP_400_BAD_REQUEST)


# ========== USUARIOS ==========

@api_view(['GET'])
@permission_classes([IsAuthenticated, IsAdmin])
def usuario_list(request):
    """Lista todos los usuarios - Solo administradores"""
    usuarios = Usuario.objects.all()
    seria = UsuarioSerializer(usuarios, many=True)
    
    registrar_auditoria(
        usuario=request.user,
        accion='VISUALIZAR',
        entidad='Usuario',
        descripcion="Listado de usuarios consultado",
        request=request
    )
    
    return Response(seria.data)


@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([IsAuthenticated, IsAdmin])
def usuario_detail(request, id):
    """Detalle, edición y eliminación de usuarios - Solo administradores"""
    try:
        usuario = Usuario.objects.get(id=id)
    except Usuario.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        seria = UsuarioSerializer(usuario)
        
        registrar_auditoria(
            usuario=request.user,
            accion='VISUALIZAR',
            entidad='Usuario',
            id_entidad=usuario.id,
            descripcion=f"Detalle de usuario {usuario.username} consultado",
            request=request
        )
        
        return Response(seria.data)

    elif request.method == 'PUT':
        datos_antes = UsuarioSerializer(usuario).data
        seria = UsuarioSerializer(usuario, data=request.data)
        
        if seria.is_valid():
            seria.save()
            datos_despues = seria.data
            
            registrar_auditoria(
                usuario=request.user,
                accion='EDITAR',
                entidad='Usuario',
                id_entidad=usuario.id,
                descripcion=f"Usuario {usuario.username} modificado",
                request=request,
                datos_antes=datos_antes,
                datos_despues=datos_despues
            )
            
            return Response(seria.data)
        return Response(seria.errors, status=status.HTTP_400_BAD_REQUEST)

    elif request.method == 'DELETE':
        usuario.activo = False
        usuario.save()
        
        registrar_auditoria(
            usuario=request.user,
            accion='ELIMINAR',
            entidad='Usuario',
            id_entidad=usuario.id,
            descripcion=f"Usuario {usuario.username} desactivado",
            request=request
        )
        
        return Response(status=status.HTTP_204_NO_CONTENT)


# ========== FICHAS MÉDICAS ==========

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def ficha_medica_list(request):
    """Lista y crea fichas médicas"""
    
    if request.method == 'GET':
        # Filtros de búsqueda según el informe
        rut_busqueda = request.query_params.get('rut', None)
        nombre_busqueda = request.query_params.get('nombre', None)
        prioridad_filtro = request.query_params.get('prioridad', None)
        
        fichas = FichaMedica.objects.filter(activa=True)
        
        # Aplicar filtros
        if rut_busqueda:
            fichas = fichas.filter(rut_paciente__icontains=rut_busqueda)
        if nombre_busqueda:
            fichas = fichas.filter(nombre_paciente__icontains=nombre_busqueda)
        if prioridad_filtro:
            fichas = fichas.filter(prioridad=prioridad_filtro)
        
        # Restricción de roles: Solo Paramédicos ven sus fichas creadas
        # TENS puede ver todas las fichas (especialmente las de paramédicos)
        if request.user.rol == 'PARAMEDICO':
            fichas = fichas.filter(usuario_creador=request.user)
        
        seria = FichaMedicaSerializer(fichas, many=True)
        
        registrar_auditoria(
            usuario=request.user,
            accion='VISUALIZAR',
            entidad='FichaMedica',
            descripcion="Listado de fichas médicas consultado",
            request=request
        )
        
        return Response(seria.data)

    elif request.method == 'POST':
        # Verificar permiso para crear fichas
        if request.user.rol not in ['ADMIN', 'TENS', 'PARAMEDICO']:
            return Response(
                {'error': 'No tiene permisos para crear fichas médicas'}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        seria = FichaMedicaCreateSerializer(data=request.data)
        if seria.is_valid():
            ficha = seria.save(usuario_creador=request.user, sincronizada=True)
            
            registrar_auditoria(
                usuario=request.user,
                accion='CREAR',
                entidad='FichaMedica',
                id_entidad=ficha.id_ficha,
                descripcion=f"Ficha médica {ficha.id_ficha} creada para paciente {ficha.nombre_paciente}",
                request=request,
                datos_despues=FichaMedicaSerializer(ficha).data
            )
            
            seria_completa = FichaMedicaSerializer(ficha)
            return Response(seria_completa.data, status=status.HTTP_201_CREATED)
        return Response(seria.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([IsAuthenticated])
def ficha_medica_detail(request, id_ficha):
    """Detalle, edición y eliminación de fichas médicas"""
    try:
        ficha = FichaMedica.objects.get(id_ficha=id_ficha)
    except FichaMedica.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

    # Verificar permisos de visualización
    # TENS puede ver todas las fichas (especialmente de paramédicos)
    # Paramédicos solo ven sus propias fichas
    if request.user.rol == 'PARAMEDICO':
        if ficha.usuario_creador != request.user:
            return Response(
                {'error': 'No tiene permisos para ver esta ficha'}, 
                status=status.HTTP_403_FORBIDDEN
            )

    if request.method == 'GET':
        seria = FichaMedicaSerializer(ficha)
        
        registrar_auditoria(
            usuario=request.user,
            accion='VISUALIZAR',
            entidad='FichaMedica',
            id_entidad=ficha.id_ficha,
            descripcion=f"Ficha médica {id_ficha} visualizada",
            request=request
        )
        
        return Response(seria.data)

    elif request.method == 'PUT':
        # Verificar permisos de edición
        if not CanEditFicha().has_object_permission(request, None, ficha):
            return Response(
                {'error': 'No tiene permisos para editar esta ficha'}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        datos_antes = FichaMedicaSerializer(ficha).data
        seria = FichaMedicaSerializer(ficha, data=request.data, partial=True)
        
        if seria.is_valid():
            # Si es doctor y está agregando diagnóstico, registrar como médico tratante
            if request.user.rol == 'DOCTOR' and 'diagnostico' in request.data:
                seria.save(medico_tratante=request.user, fecha_atencion=timezone.now())
            else:
                seria.save()
            
            datos_despues = seria.data
            
            registrar_auditoria(
                usuario=request.user,
                accion='EDITAR',
                entidad='FichaMedica',
                id_entidad=ficha.id_ficha,
                descripcion=f"Ficha médica {id_ficha} modificada",
                request=request,
                datos_antes=datos_antes,
                datos_despues=datos_despues
            )
            
            return Response(seria.data)
        return Response(seria.errors, status=status.HTTP_400_BAD_REQUEST)

    elif request.method == 'DELETE':
        # Solo administradores pueden eliminar
        if request.user.rol != 'ADMIN':
            return Response(
                {'error': 'Solo administradores pueden eliminar fichas'}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        ficha.activa = False
        ficha.save()
        
        registrar_auditoria(
            usuario=request.user,
            accion='ELIMINAR',
            entidad='FichaMedica',
            id_entidad=ficha.id_ficha,
            descripcion=f"Ficha médica {id_ficha} desactivada",
            request=request
        )
        
        return Response(status=status.HTTP_204_NO_CONTENT)


# ========== SIGNOS VITALES ==========

@api_view(['POST'])
@permission_classes([IsAuthenticated, IsAdminOrTensOrParamedico])
def signos_vitales_create(request, id_ficha):
    """Crear signos vitales para una ficha médica"""
    try:
        ficha = FichaMedica.objects.get(id_ficha=id_ficha)
    except FichaMedica.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)
    
    data = request.data.copy()
    data['ficha_medica'] = ficha.id_ficha
    
    seria = SignosVitalesSerializer(data=data)
    if seria.is_valid():
        signos = seria.save()
        
        registrar_auditoria(
            usuario=request.user,
            accion='CREAR',
            entidad='SignosVitales',
            id_entidad=signos.id,
            descripcion=f"Signos vitales registrados para ficha {id_ficha}",
            request=request
        )
        
        return Response(seria.data, status=status.HTTP_201_CREATED)
    return Response(seria.errors, status=status.HTTP_400_BAD_REQUEST)


# ========== AUDITORÍA ==========

@api_view(['GET'])
@permission_classes([IsAuthenticated, IsAdmin])
def auditoria_list(request):
    """Lista registros de auditoría - Solo administradores"""
    auditorias = Auditoria.objects.all()
    
    # Filtros opcionales
    usuario_filtro = request.query_params.get('usuario', None)
    accion_filtro = request.query_params.get('accion', None)
    entidad_filtro = request.query_params.get('entidad', None)
    
    if usuario_filtro:
        auditorias = auditorias.filter(usuario__username__icontains=usuario_filtro)
    if accion_filtro:
        auditorias = auditorias.filter(accion=accion_filtro)
    if entidad_filtro:
        auditorias = auditorias.filter(entidad=entidad_filtro)
    
    seria = AuditoriaSerializer(auditorias, many=True)
    return Response(seria.data)


# ========== DASHBOARD Y REPORTES ==========

@api_view(['GET'])
@permission_classes([IsAuthenticated, IsAdminOrDoctor])
def dashboard_estadisticas(request):
    """Dashboard con estadísticas en tiempo real - Administradores y Doctores"""
    from django.db.models import Count, Avg, Q
    from django.utils import timezone
    from datetime import timedelta
    
    # Filtro de fecha opcional
    dias = int(request.query_params.get('dias', 30))
    fecha_desde = timezone.now() - timedelta(days=dias)
    
    # Estadísticas de fichas médicas
    total_fichas = FichaMedica.objects.filter(activa=True).count()
    fichas_ultimo_mes = FichaMedica.objects.filter(activa=True, fecha_creacion__gte=fecha_desde).count()
    fichas_por_prioridad = FichaMedica.objects.filter(activa=True).values('prioridad').annotate(total=Count('id_ficha'))
    
    # Estadísticas por roles de creadores
    fichas_por_creador = (
        FichaMedica.objects.filter(activa=True, fecha_creacion__gte=fecha_desde)
        .values('usuario_creador__rol')
        .annotate(total=Count('id_ficha'))
    )
    
    # Fichas activas recientes
    fichas_recientes = FichaMedica.objects.filter(activa=True).order_by('-fecha_creacion')[:10]
    fichas_seria = FichaMedicaSerializer(fichas_recientes, many=True)
    
    # Estadísticas de usuarios
    total_usuarios = Usuario.objects.filter(activo=True).count()
    usuarios_por_rol = Usuario.objects.filter(activo=True).values('rol').annotate(total=Count('id'))
    
    # Estadísticas de auditoría
    total_acciones = Auditoria.objects.filter(fecha_hora__gte=fecha_desde).count()
    acciones_por_tipo = (
        Auditoria.objects.filter(fecha_hora__gte=fecha_desde)
        .values('accion')
        .annotate(total=Count('id'))
    )
    
    estadisticas = {
        'periodo_dias': dias,
        'fichas_medicas': {
            'total': total_fichas,
            'ultimo_mes': fichas_ultimo_mes,
            'por_prioridad': list(fichas_por_prioridad),
        },
        'usuarios': {
            'total': total_usuarios,
            'por_rol': list(usuarios_por_rol),
        },
        'auditoria': {
            'total_acciones_ultimo_mes': total_acciones,
            'acciones_por_tipo': list(acciones_por_tipo),
        },
        'fichas_recientes': fichas_seria.data,
    }
    
    registrar_auditoria(
        usuario=request.user,
        accion='VISUALIZAR',
        entidad='Dashboard',
        descripcion="Dashboard de estadísticas consultado",
        request=request
    )
    
    return Response(estadisticas)


@api_view(['GET'])
@permission_classes([IsAuthenticated, IsAdminOrDoctor])
def reporte_fichas(request):
    """Genera reporte de fichas médicas - Administradores y Doctores"""
    from datetime import datetime
    
    fecha_desde = request.query_params.get('fecha_desde', None)
    fecha_hasta = request.query_params.get('fecha_hasta', None)
    prioridad = request.query_params.get('prioridad', None)
    rol_creador = request.query_params.get('rol_creador', None)
    
    fichas = FichaMedica.objects.filter(activa=True)
    
    # Aplicar filtros
    if fecha_desde:
        try:
            fecha_desde_obj = datetime.strptime(fecha_desde, '%Y-%m-%d')
            fichas = fichas.filter(fecha_creacion__gte=fecha_desde_obj)
        except ValueError:
            pass
    
    if fecha_hasta:
        try:
            fecha_hasta_obj = datetime.strptime(fecha_hasta, '%Y-%m-%d')
            fichas = fichas.filter(fecha_creacion__lte=fecha_hasta_obj)
        except ValueError:
            pass
    
    if prioridad:
        fichas = fichas.filter(prioridad=prioridad)
    
    if rol_creador:
        fichas = fichas.filter(usuario_creador__rol=rol_creador)
    
    seria = FichaMedicaSerializer(fichas, many=True)
    
    registrar_auditoria(
        usuario=request.user,
        accion='EXPORTAR',
        entidad='FichaMedica',
        descripcion="Reporte de fichas médicas generado",
        request=request
    )
    
    return Response({
        'total_registros': fichas.count(),
        'filtros_aplicados': {
            'fecha_desde': fecha_desde,
            'fecha_hasta': fecha_hasta,
            'prioridad': prioridad,
            'rol_creador': rol_creador,
        },
        'datos': seria.data
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated, IsAdmin])
def reporte_auditoria(request):
    """Genera reporte de auditoría - Solo Administradores"""
    from datetime import datetime
    
    fecha_desde = request.query_params.get('fecha_desde', None)
    fecha_hasta = request.query_params.get('fecha_hasta', None)
    usuario = request.query_params.get('usuario', None)
    accion = request.query_params.get('accion', None)
    
    auditorias = Auditoria.objects.all()
    
    # Aplicar filtros
    if fecha_desde:
        try:
            fecha_desde_obj = datetime.strptime(fecha_desde, '%Y-%m-%d')
            auditorias = auditorias.filter(fecha_hora__gte=fecha_desde_obj)
        except ValueError:
            pass
    
    if fecha_hasta:
        try:
            fecha_hasta_obj = datetime.strptime(fecha_hasta, '%Y-%m-%d')
            auditorias = auditorias.filter(fecha_hora__lte=fecha_hasta_obj)
        except ValueError:
            pass
    
    if usuario:
        auditorias = auditorias.filter(usuario__username__icontains=usuario)
    
    if accion:
        auditorias = auditorias.filter(accion=accion)
    
    seria = AuditoriaSerializer(auditorias, many=True)
    
    return Response({
        'total_registros': auditorias.count(),
        'filtros_aplicados': {
            'fecha_desde': fecha_desde,
            'fecha_hasta': fecha_hasta,
            'usuario': usuario,
            'accion': accion,
        },
        'datos': seria.data
    })
