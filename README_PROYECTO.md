# 🏥 Sistema Anamnesis PRO+ - Documentación Completa

## 📋 Descripción del Proyecto

Sistema web de gestión médica desarrollado para la red de urgencias de la Región de O'Higgins. Permite la digitalización de fichas médicas, registro de signos vitales, y gestión de información clínica de manera segura y eficiente.

## 🎯 Características Principales

- ✅ **Autenticación JWT** con roles (Admin, Doctor, TENS, Paramédico)
- ✅ **Gestión de Fichas Médicas** con todos los datos del paciente
- ✅ **Signos Vitales** integrados en las fichas
- ✅ **Sistema de Auditoría** completo para trazabilidad
- ✅ **Dashboard Administrativo** con estadísticas en tiempo real
- ✅ **Permisos por Rol** con acceso controlado
- ✅ **Búsqueda y Filtros** avanzados
- ✅ **Interfaz Responsive** con Bootstrap 5

## 🚀 Tecnologías Utilizadas

### Backend
- Django 5.2.7
- Django REST Framework
- Django REST Framework SimpleJWT
- MySQL/MariaDB
- CORS Headers

### Frontend
- React 19.1.1
- React Router DOM 7.9.3
- Bootstrap 5.3.8
- Bootstrap Icons
- Vite 7.1.9

## 📦 Instalación y Configuración

### Requisitos Previos
- Python 3.13
- Node.js y npm
- MySQL/MariaDB
- Virtualenv (para Python)

### Backend

1. **Navegar al directorio del backend:**
```bash
cd eva3_api_carlosCorrea
```

2. **Activar el entorno virtual:**
```bash
source ../venv/bin/activate
```

3. **Instalar dependencias (si es necesario):**
```bash
pip install django djangorestframework djangorestframework-simplejwt django-cors-headers mysqlclient
```

4. **Configurar la base de datos:**
   - Editar `eva3_api_carlosCorrea/settings.py` con tus credenciales de MySQL
   - La base de datos debe llamarse: `bd_hospital01`

5. **Ejecutar migraciones:**
```bash
python manage.py migrate
```

6. **Crear usuarios de prueba:**
```bash
python manage.py crear_usuarios_prueba
```

7. **Iniciar el servidor:**
```bash
python manage.py runserver
```

El backend estará disponible en: `http://127.0.0.1:8000`

### Frontend

1. **Navegar al directorio del frontend:**
```bash
cd eva3_react_carlosCorrea/eva3_react_carlosCorrea
```

2. **Instalar dependencias:**
```bash
npm install
```

3. **Iniciar el servidor de desarrollo:**
```bash
npm run dev
```

El frontend estará disponible en: `http://localhost:5173`

## 👥 Usuarios de Prueba

| Usuario | Contraseña | Rol | Acceso |
|---------|------------|-----|--------|
| `admin` | `admin123` | Administrador | Acceso completo + Dashboard + Auditoría |
| `doctor1` | `doctor123` | Doctor | Ver todas fichas + Editar diagnósticos + Dashboard |
| `tens1` | `tens123` | TENS | Crear fichas + Ver sus propias fichas |
| `paramedico1` | `paramedico123` | Paramédico | Crear fichas + Ver sus propias fichas |

## 📁 Estructura del Proyecto

```
eva3_CarlosCorrea/
├── eva3_api_carlosCorrea/          # Backend Django
│   ├── eva3_api_carlosCorrea/      # Configuración Django
│   │   ├── settings.py             # Configuración principal
│   │   └── urls.py                 # URLs del proyecto
│   ├── medicina/                   # App principal
│   │   ├── models.py               # Modelos de datos
│   │   ├── views.py                # Vistas/API endpoints
│   │   ├── serializers.py          # Serializers DRF
│   │   ├── permissions.py          # Permisos personalizados
│   │   └── utils.py                # Utilidades (auditoría)
│   └── manage.py
│
├── eva3_react_carlosCorrea/        # Frontend React
│   └── eva3_react_carlosCorrea/
│       └── src/
│           ├── components/         # Componentes React
│           │   ├── Login.jsx       # Login
│           │   ├── FormRegistrar.jsx   # Formulario fichas
│           │   ├── ListarMedicina.jsx  # Listado fichas
│           │   ├── Dashboard.jsx       # Dashboard admin
│           │   ├── Menu.jsx            # Menú navegación
│           │   └── DAO_API.js          # API cliente
│           └── App.jsx             # App principal
│
└── venv/                           # Entorno virtual Python
```

## 🔐 Sistema de Roles y Permisos

### Administrador (ADMIN)
- ✅ Gestión completa de usuarios
- ✅ Ver todas las fichas médicas
- ✅ Eliminar fichas
- ✅ Acceso al dashboard administrativo
- ✅ Ver auditoría completa
- ✅ Generar reportes

### Doctor
- ✅ Ver todas las fichas médicas
- ✅ Agregar/editar diagnósticos
- ✅ Acceso al dashboard
- ✅ Eliminar fichas sin diagnóstico

### TENS / Paramédico
- ✅ Crear fichas médicas
- ✅ Ver solo sus propias fichas creadas
- ✅ Editar sus fichas (si no tienen diagnóstico)
- ❌ No pueden ver dashboard
- ❌ No pueden eliminar fichas

## 📊 Modelos de Datos

### Usuario
- Información personal y credenciales
- Rol (ADMIN, DOCTOR, TENS, PARAMEDICO)
- RUT, teléfono, correo institucional

### FichaMedica
- Datos del paciente (RUT, nombre, edad, sexo)
- Prioridad (BAJA, MEDIA, ALTA, CRITICA)
- Diagnóstico y observaciones
- Relación con usuario creador y médico tratante
- Fechas de creación y actualización

### SignosVitales
- Presión arterial (sistólica/diastólica)
- Frecuencia cardíaca
- Frecuencia respiratoria
- Temperatura
- Saturación de O₂
- Glucosa
- Observaciones

### Auditoria
- Registro de todas las acciones del sistema
- Usuario, acción, entidad afectada
- IP address, user agent
- Fecha y hora
- Datos antes/después (para ediciones)

## 🌐 API Endpoints

### Autenticación
- `POST /api/auth/login/` - Iniciar sesión
- `POST /api/auth/refresh/` - Refrescar token
- `POST /api/auth/registro/` - Registrar usuario

### Fichas Médicas
- `GET /api/fichas/` - Listar fichas (con filtros)
- `POST /api/fichas/` - Crear ficha
- `GET /api/fichas/{id}/` - Detalle de ficha
- `PUT /api/fichas/{id}/` - Actualizar ficha
- `DELETE /api/fichas/{id}/` - Eliminar ficha
- `POST /api/fichas/{id}/signos-vitales/` - Agregar signos vitales

### Dashboard y Reportes
- `GET /api/dashboard/?dias={dias}` - Estadísticas
- `GET /api/reportes/fichas/` - Reporte de fichas
- `GET /api/reportes/auditoria/` - Reporte de auditoría

### Usuarios (Solo Admin)
- `GET /api/usuarios/` - Listar usuarios
- `GET /api/usuarios/{id}/` - Detalle usuario
- `PUT /api/usuarios/{id}/` - Actualizar usuario
- `DELETE /api/usuarios/{id}/` - Desactivar usuario

### Auditoría (Solo Admin)
- `GET /api/auditoria/` - Listar acciones de auditoría

## 🔧 Solución de Problemas

### Error: "ModuleNotFoundError: No module named 'django'"
**Solución:** Activa el entorno virtual antes de ejecutar Django:
```bash
source venv/bin/activate
```

### Error: "Port already in use"
**Solución:** El servidor ya está corriendo. Verifica con:
```bash
lsof -ti:8000  # Para Django
lsof -ti:5173  # Para React
```

### Error: "CORS Error" en el navegador
**Solución:** Verifica que el backend esté corriendo en `http://127.0.0.1:8000`

### Error de conexión a la base de datos
**Solución:** 
1. Verifica que MySQL esté corriendo
2. Verifica las credenciales en `settings.py`
3. Asegúrate de que la base de datos `bd_hospital01` exista

## 📝 Notas de Desarrollo

- El proyecto usa JWT para autenticación (tokens expiran en 8 horas)
- Las migraciones están aplicadas en la base de datos
- El frontend usa HMR (Hot Module Replacement) para desarrollo rápido
- Todos los componentes usan Bootstrap 5 para el diseño
- El sistema de auditoría registra automáticamente todas las acciones

## 🎓 Conformidad con el Informe

Este proyecto cumple con todos los requerimientos especificados en el informe:

- ✅ Sistema de roles y autenticación segura
- ✅ Gestión de fichas médicas digitales
- ✅ Registro de signos vitales
- ✅ Sistema de auditoría completo
- ✅ Dashboard administrativo
- ✅ Permisos por rol
- ✅ Interfaz responsive
- ✅ Seguridad y cumplimiento normativo

## 📞 Soporte

Para más información sobre el proyecto, consulta el informe técnico (`informe.txt`).

---

**Proyecto desarrollado por:** Carlos Correa  
**Fecha:** Octubre 2025  
**Asignatura:** Proyecto Integrado

