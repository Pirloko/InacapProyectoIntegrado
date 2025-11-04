# 🧪 Instrucciones para Probar el Sistema Anamnesis PRO+

## ✅ Pasos Completados

1. ✓ Base de datos `bd_hospital01` configurada
2. ✓ Migraciones aplicadas
3. ✓ Usuarios de prueba creados
4. ✓ Frontend actualizado con sistema de login

## 🚀 Pasos para Probar

### 1. Iniciar el Backend (Django)

En una terminal, ejecuta:

```bash
cd /Users/carlosetier/Desktop/eva3_CarlosCorrea/eva3_api_carlosCorrea
../venv/bin/python3 manage.py runserver
```

Deberías ver:
```
Watching for file changes with StatReloader
Performing system checks...
System check identified no issues (0 silenced).
...
Starting development server at http://127.0.0.1:8000/
```

### 2. Iniciar el Frontend (React)

En otra terminal, ejecuta:

```bash
cd /Users/carlosetier/Desktop/eva3_CarlosCorrea/eva3_react_carlosCorrea/eva3_react_carlosCorrea
npm run dev
```

Deberías ver:
```
VITE v7.1.9  ready in 564 ms
➜  Local:   http://localhost:5173/
```

### 3. Probar el Login

1. Abre tu navegador en: **http://localhost:5173**
2. Deberías ver la pantalla de login
3. Prueba con estos usuarios:

#### 👤 Usuarios de Prueba:

| Usuario | Contraseña | Rol | Acceso |
|---------|------------|-----|--------|
| `admin` | `admin123` | Administrador | Acceso completo + Dashboard + Auditoría |
| `doctor1` | `doctor123` | Doctor | Ver todas las fichas + Editar diagnósticos + Dashboard |
| `tens1` | `tens123` | TENS | Crear fichas + Ver sus propias fichas |
| `paramedico1` | `paramedico123` | Paramédico | Crear fichas + Ver sus propias fichas |

### 4. Qué Verificar

#### ✅ Verificaciones Básicas:

- [ ] El login funciona con todos los usuarios
- [ ] Redirige correctamente según el rol
- [ ] El menú muestra las opciones correctas según el rol
- [ ] El logout funciona correctamente
- [ ] Si no estás autenticado, te redirige al login

#### ⚠️ Problemas Conocidos:

- **Formulario de Registro**: Aún está configurado para "Medicinas", necesitamos adaptarlo a "Fichas Médicas" (FASE 7)
- **Listado**: Aún está configurado para "Medicinas", necesitamos adaptarlo a "Fichas Médicas" (FASE 8)

### 5. Probar la API directamente (Opcional)

Si quieres probar la API con curl o Postman:

```bash
# 1. Login
curl -X POST http://127.0.0.1:8000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'

# Deberías recibir un JSON con:
# {
#   "access": "token_jwt_aqui",
#   "refresh": "refresh_token_aqui",
#   "user": {...}
# }

# 2. Obtener fichas (reemplaza TOKEN con el access token)
curl http://127.0.0.1:8000/api/fichas/ \
  -H "Authorization: Bearer TOKEN"

# 3. Ver estadísticas del dashboard
curl http://127.0.0.1:8000/api/dashboard/ \
  -H "Authorization: Bearer TOKEN"
```

## 📝 Notas Importantes

1. **Base de datos nueva**: La base de datos `bd_hospital01` está limpia, solo tiene los usuarios de prueba
2. **Frontend en desarrollo**: Los componentes de formulario y listado aún necesitan adaptación
3. **Autenticación JWT**: Los tokens expiran después de 8 horas (configurable en settings.py)

## 🔧 Si algo no funciona

### Error: "Port already in use"
El servidor ya está corriendo. Solo necesitas verificar que esté activo.

### Error: "Module not found"
Verifica que todas las dependencias estén instaladas:
```bash
cd /Users/carlosetier/Desktop/eva3_CarlosCorrea/eva3_api_carlosCorrea
../venv/bin/python3 -m pip install -r requirements.txt
```

### Error: "CORS Error" en el navegador
Verifica que el backend esté corriendo en `http://127.0.0.1:8000/`

## 📞 Siguiente Paso

Una vez que verifiques que el login funciona, podemos continuar con:
- **FASE 7**: Adaptar el formulario para crear fichas médicas
- **FASE 8**: Adaptar el listado para mostrar fichas médicas
- **FASE 9**: Crear el dashboard administrativo

