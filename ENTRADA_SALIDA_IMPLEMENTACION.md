# Implementación del Módulo Entrada/Salida

## 📋 Resumen

Se ha implementado exitosamente el módulo de control de Entrada/Salida en el sistema, integrando la tabla `entradasalida` en el backend y frontend.

## 🎯 Archivos Creados/Modificados

### Backend

#### 1. **Modelo** - `backend/src/models/EntradaSalida.js`
- Define la estructura de la tabla `entradasalida`
- Campos:
  - `id`: PRIMARY KEY AUTO_INCREMENT
  - `rut`: STRING(20) - RUT de la persona
  - `i_o`: ENUM('ENTRADA', 'SALIDA') - Tipo de evento
  - `fechahora`: DATE - Timestamp del evento (default NOW)
- Sin timestamps de Sequelize (usa `fechahora` personalizado)

#### 2. **Controlador** - `backend/src/controllers/entradaSalidaController.js`
Funciones implementadas:
- `getAll()` - Obtener todos los registros con paginación y filtros
- `getById(id)` - Obtener registro por ID
- `create()` - Crear nuevo registro manualmente
- `getByRut(rut)` - Obtener registros de un RUT específico
- `getStats()` - Obtener estadísticas (totales, hoy, personas únicas)
- `delete(id)` - Eliminar registro (solo admin)

Filtros soportados:
- Por RUT (búsqueda parcial)
- Por tipo (ENTRADA/SALIDA)
- Por rango de fechas (fechaInicio - fechaFin)

#### 3. **Rutas** - `backend/src/routes/entradaSalida.js`
Endpoints:
- `GET /api/entrada-salida` - Listar registros (con filtros y paginación)
- `GET /api/entrada-salida/stats` - Obtener estadísticas
- `GET /api/entrada-salida/rut/:rut` - Registros por RUT
- `GET /api/entrada-salida/:id` - Registro específico
- `POST /api/entrada-salida` - Crear registro
- `DELETE /api/entrada-salida/:id` - Eliminar registro

Todas las rutas requieren autenticación (`authenticateToken`)

#### 4. **Configuración**
- Actualizado `backend/src/models/index.js` para incluir EntradaSalida
- Actualizado `backend/src/index.js` para registrar las rutas

### Frontend

#### 1. **Componente Principal** - `frontend/src/components/entradaSalida/EntradaSalida.js`

**Características:**
- Diseño responsive con Material-UI
- Tarjetas de estadísticas en tiempo real:
  - Total de registros (últimos 7 días)
  - Entradas hoy
  - Salidas hoy
  - Personas únicas (últimos 7 días)
  
**Filtros implementados:**
- Búsqueda por RUT
- Filtro por tipo (ENTRADA/SALIDA/Todos)
- Rango de fechas (desde-hasta)
- Botones de Buscar y Limpiar filtros

**Tabla de registros:**
- Paginación completa
- Columnas: ID, RUT, Tipo, Fecha y Hora
- Chips de colores según tipo:
  - Verde (success) para ENTRADA
  - Naranja (warning) para SALIDA
- Iconos: Login para ENTRADA, Logout para SALIDA
- Skeleton loaders durante carga
- Formato de fecha: dd/MM/yyyy HH:mm:ss

#### 2. **Configuración de Rutas** - `frontend/src/App.js`
- Agregada ruta protegida: `/entrada-salida`
- Import del componente EntradaSalida

#### 3. **Navegación** - `frontend/src/components/Layout.js`
- Agregado ítem de menú "Entrada/Salida" con icono LoginIcon
- Navegación funcional desde el sidebar

## 📊 Estadísticas Disponibles

El módulo proporciona las siguientes estadísticas:

```javascript
{
  periodo: {
    dias: 7,
    desde: Date,
    hasta: Date
  },
  totales: {
    registros: Number,      // Total de registros en el período
    entradas: Number,       // Total de entradas
    salidas: Number,        // Total de salidas
    personasUnicas: Number  // Cantidad de RUTs únicos
  },
  hoy: {
    registros: Number,      // Registros de hoy
    entradas: Number,       // Entradas de hoy
    salidas: Number         // Salidas de hoy
  }
}
```

## 🔌 API Endpoints

### Obtener registros
```http
GET /api/entrada-salida?page=1&limit=50&tipo=ENTRADA&rut=12345678-9&fechaInicio=2025-01-01&fechaFin=2025-01-31
```

### Obtener estadísticas
```http
GET /api/entrada-salida/stats?dias=7
```

### Obtener por RUT
```http
GET /api/entrada-salida/rut/12345678-9?page=1&limit=20
```

### Crear registro
```http
POST /api/entrada-salida
Content-Type: application/json

{
  "rut": "12345678-9",
  "i_o": "ENTRADA"
}
```

### Eliminar registro
```http
DELETE /api/entrada-salida/:id
```

## 🔐 Seguridad

- Todas las rutas del backend requieren autenticación JWT
- Validación de formato de RUT
- Validación de tipo de evento (solo ENTRADA o SALIDA)
- Sanitización de inputs en filtros

## 🎨 UI/UX

- **Diseño responsive**: Se adapta a móviles, tablets y desktop
- **Tarjetas de estadísticas**: Con gradientes de colores y iconos
- **Chips de colores**: Verde para entradas, naranja para salidas
- **Iconos contextuales**: Login/Logout según tipo, persona para RUT, calendario para fecha
- **Filtros intuitivos**: Con botones de búsqueda y limpieza
- **Paginación**: Configurable (10, 25, 50, 100 registros por página)
- **Estados de carga**: Skeletons mientras carga datos
- **Mensajes de error**: Alerts de Material-UI
- **Notificaciones**: Snackbar para feedback de acciones

## 🔄 Integración con API Python (api.py)

El archivo `api/api.py` ya está configurado para recibir eventos del dispositivo de control de acceso:

```python
@app.route('/entrada', methods=['POST'])
def index():
    payload = request.form.get('event_log')  # Recibe multipart/form-data
    # Procesa el evento y guarda en la BD
```

Este endpoint procesa eventos con:
- `Content-Type: multipart/form-data`
- Campo: `event_log` con JSON stringificado
- Guarda en la tabla `entradasalida` cuando detecta `majorEventType=5` y `subEventType=75`

## 📝 Próximos Pasos Sugeridos

1. **Asociar RUT con Residente**: Descomentar la asociación en el modelo si se desea enlazar registros con la tabla de residentes
2. **Reportes**: Crear endpoint para exportar registros a Excel/PDF
3. **Dashboard en tiempo real**: Implementar WebSocket para actualización automática
4. **Gráficos**: Agregar visualizaciones de entradas/salidas por hora/día
5. **Alertas**: Notificaciones cuando una persona permanece mucho tiempo dentro/fuera

## ✅ Testing

Para probar el módulo:

1. **Iniciar el backend**: 
   ```bash
   cd backend
   npm start
   ```

2. **Iniciar el frontend**:
   ```bash
   cd frontend
   npm start
   ```

3. **Acceder al módulo**: `http://localhost:3000/entrada-salida`

4. **Probar API con curl**:
   ```bash
   curl -X GET "http://localhost:3001/api/entrada-salida" \
     -H "Authorization: Bearer YOUR_TOKEN"
   ```

## 📚 Dependencias Necesarias

El módulo utiliza las siguientes dependencias que ya están instaladas:

**Backend:**
- express
- sequelize
- pg
- jsonwebtoken

**Frontend:**
- react
- react-router-dom
- @mui/material
- @mui/icons-material
- date-fns

## 🎉 Conclusión

El módulo de Entrada/Salida ha sido completamente integrado en el sistema, proporcionando:
- ✅ CRUD completo en backend
- ✅ Interfaz visual moderna y responsive
- ✅ Filtros y búsquedas avanzadas
- ✅ Estadísticas en tiempo real
- ✅ Integración con dispositivo de control de acceso vía API Python
- ✅ Seguridad con autenticación JWT


