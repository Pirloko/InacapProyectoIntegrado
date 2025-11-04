# 👥 Funcionalidades del Sistema Anamnesis PRO+ por Rol

## 🔐 Sistema de Roles Implementado

El sistema cuenta con 4 roles diferentes, cada uno con permisos y dashboards específicos:

---

## 👨‍⚕️ DOCTOR (Dashboard Médico)

### Acceso inicial
- **Usuario:** `doctor1`
- **Contraseña:** `doctor123`
- **Dashboard:** http://localhost:5173/dashboard-doctor

### 📊 Dashboard Médico incluye:

#### Estadísticas
- ✅ **Total de fichas** activas
- ✅ **Fichas de prioridad alta** (ALTA + CRÍTICA) - **solo activas del momento**
- ✅ **Fichas críticas** separadas
- ✅ **Fichas recientes** (últimas 5)

#### Funcionalidades
- ✅ **Ver todas las fichas** ordenadas por prioridad (CRÍTICA → ALTA → MEDIA → BAJA)
- ✅ **Buscar y filtrar** por RUT, nombre o prioridad
- ✅ **Atender fichas** mediante modal de edición

### 🩺 Al atender una ficha médica, el doctor puede:
1. **Agregar diagnóstico médico** (obligatorio)
2. **Indicar tratamientos** a seguir (obligatorio)
3. **Especificar insumos** que deben prepararse antes de la llegada de la ambulancia

### Vista detallada incluye:
- Datos completos del paciente
- Signos vitales registrados
- Observaciones iniciales del paramédico/TENS
- Formulario de atención médica

### Permisos:
- ✅ Ver todas las fichas médicas
- ✅ Editar cualquier ficha (agregar diagnóstico, tratamientos, insumos)
- ✅ Acceso al dashboard médico
- ❌ No puede eliminar fichas
- ❌ No puede crear fichas

---

## 👨‍⚕️ TENS (Dashboard TENS)

### Acceso inicial
- **Usuario:** `tens1`
- **Contraseña:** `tens123`
- **Dashboard:** http://localhost:5173/dashboard-tens

### 📊 Dashboard TENS incluye:

#### Estadísticas
- ✅ **Total de fichas** registradas
- ✅ **Fichas de paramédicos** (para revisión)
- ✅ **Fichas pendientes** (sin diagnóstico)

#### Funcionalidades principales
- ✅ **Botón destacado:** "Crear Nueva Ficha Médica"
- ✅ **Ver TODAS las fichas médicas** (incluidas las de paramédicos)
- ✅ **Editar TODAS las fichas médicas**
- ✅ **Buscar y filtrar** por RUT, nombre o prioridad
- ✅ **Tabla completa** con todas las fichas ordenadas
- ✅ **Fichas recientes** (últimas 5)

### 📝 Puede editar:
- ✅ **Observaciones** de cualquier ficha
- ✅ Fichas creadas por paramédicos
- ✅ Sus propias fichas
- ❌ NO puede modificar diagnóstico, tratamientos o insumos (solo doctor)

### Vista detallada incluye:
- Datos del paciente
- Signos vitales
- Diagnóstico y tratamientos (si fueron agregados por el doctor)
- Insumos requeridos
- Botón de edición

### Permisos:
- ✅ Crear fichas médicas
- ✅ Ver TODAS las fichas médicas
- ✅ Editar TODAS las fichas médicas (observaciones)
- ❌ No puede eliminar fichas
- ❌ No puede agregar diagnóstico/tratamientos

---

## 🚑 PARAMÉDICO (Vista Básica)

### Acceso inicial
- **Usuario:** `paramedico1`
- **Contraseña:** `paramedico123`
- **Dashboard:** http://localhost:5173/listado

### Funcionalidades
- ✅ **Crear nuevas fichas médicas** en terreno
- ✅ **Ver solo sus propias fichas** creadas
- ✅ **Editar solo sus fichas** (si no tienen diagnóstico)

### Permisos:
- ✅ Crear fichas médicas
- ✅ Ver solo sus fichas
- ✅ Editar solo sus fichas (sin diagnóstico)
- ❌ No puede ver fichas de otros
- ❌ No puede eliminar fichas
- ❌ No acceso a dashboard

---

## 👨‍💼 ADMINISTRADOR (Dashboard Admin)

### Acceso inicial
- **Usuario:** `admin`
- **Contraseña:** `admin123`
- **Dashboard:** http://localhost:5173/dashboard

### 📊 Dashboard Administrativo incluye:

#### Estadísticas completas
- Total de fichas médicas
- Usuarios activos
- Acciones del sistema
- Fichas críticas

#### Visualizaciones
- Fichas por prioridad (gráficos de barras)
- Usuarios por rol
- Actividad del sistema (auditoría)
- Fichas recientes

#### Reportes
- Generar reporte de fichas
- Imprimir dashboard
- Actualización en tiempo real

### Permisos:
- ✅ Ver todas las fichas médicas
- ✅ Crear fichas médicas
- ✅ Editar cualquier ficha
- ✅ Eliminar fichas
- ✅ Gestión de usuarios
- ✅ Acceso a auditoría completa
- ✅ Generar reportes

---

## 📋 Resumen de Permisos

| Funcionalidad | Admin | Doctor | TENS | Paramédico |
|---------------|-------|--------|------|------------|
| **Crear fichas** | ✅ | ❌ | ✅ | ✅ |
| **Ver fichas** | Todas | Todas | **Todas** | Solo suyas |
| **Editar fichas** | Todas | Diagnóstico/Tratamientos/Insumos | **Todas** (observaciones) | Solo suyas (sin diag.) |
| **Eliminar fichas** | ✅ | ❌ | ❌ | ❌ |
| **Dashboard** | Admin completo | Dashboard Médico | **Dashboard TENS** | Listado básico |
| **Agregar diagnóstico** | ✅ | ✅ | ❌ | ❌ |
| **Agregar tratamientos** | ✅ | ✅ | ❌ | ❌ |
| **Agregar insumos** | ✅ | ✅ | ❌ | ❌ |
| **Gestión usuarios** | ✅ | ❌ | ❌ | ❌ |
| **Auditoría** | ✅ | ❌ | ❌ | ❌ |

---

## 🔄 Flujo de Trabajo del Sistema

### 1. En Terreno (Paramédico)
1. El paramédico crea la ficha médica con datos del paciente
2. Registra signos vitales
3. Agrega observaciones iniciales
4. La ficha queda visible para TENS y doctores

### 2. Durante Traslado (TENS)
1. El TENS revisa las fichas de los paramédicos
2. Puede editar/completar información
3. Agrega observaciones adicionales
4. Verifica que todos los datos estén correctos

### 3. En Hospital (Doctor)
1. El doctor ve las fichas ordenadas por prioridad
2. Atiende las fichas críticas primero
3. Agrega:
   - Diagnóstico médico
   - Tratamientos a seguir
   - Insumos que deben prepararse
4. La ficha queda marcada como "Atendida"

### 4. Administración (Admin)
1. Supervisa el sistema completo
2. Revisa estadísticas y reportes
3. Gestiona usuarios
4. Audita las acciones del sistema

---

## 🎯 Cambios Implementados para TENS

### Antes:
- ❌ Solo veían sus propias fichas
- ❌ Solo editaban sus fichas
- ❌ No tenían dashboard

### Ahora:
- ✅ **Ven TODAS las fichas médicas** (especialmente de paramédicos)
- ✅ **Editan TODAS las fichas** (observaciones)
- ✅ **Dashboard propio** con estadísticas
- ✅ **Búsqueda y filtros** avanzados
- ✅ **Botón rápido** para crear nuevas fichas

---

## 🎯 Cambios Implementados para Doctor

### Nuevas funcionalidades:
- ✅ **Dashboard médico específico**
- ✅ **Fichas ordenadas por prioridad**
- ✅ **Contador de fichas de alta prioridad** (activas)
- ✅ **Agregar diagnóstico**
- ✅ **Indicar tratamientos**
- ✅ **Especificar insumos a preparar**
- ✅ **Búsqueda y filtros** por RUT, nombre, prioridad

---

Este diseño sigue el flujo de atención de emergencias descrito en el informe, donde cada rol tiene responsabilidades específicas en diferentes momentos del proceso de atención médica.

