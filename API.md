# Documentación de la API

Esta documentación describe todos los endpoints disponibles en el Sistema de Control de Acceso.

## 🔐 Autenticación

La API utiliza JWT (JSON Web Tokens) para la autenticación. Incluye el token en el header `Authorization`:

```
Authorization: Bearer <token>
```

## 📋 Endpoints

### Autenticación

#### `POST /api/auth/login`
Iniciar sesión en el sistema.

**Request:**
```json
{
  "username": "admin",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "username": "admin",
    "nombre": "Administrador",
    "rol": "Administrador"
  }
}
```

#### `POST /api/auth/logout`
Cerrar sesión.

**Response:**
```json
{
  "success": true,
  "message": "Sesión cerrada exitosamente"
}
```

#### `GET /api/auth/me`
Obtener información del usuario actual.

**Response:**
```json
{
  "success": true,
  "user": {
    "id": 1,
    "username": "admin",
    "nombre": "Administrador",
    "apellido": "Sistema",
    "email": "admin@ejemplo.com",
    "rol": "Administrador",
    "perfil": "Administrador del Sistema"
  }
}
```

### Usuarios

#### `GET /api/users`
Obtener lista de usuarios con paginación.

**Query Parameters:**
- `page` (number): Número de página (default: 1)
- `limit` (number): Elementos por página (default: 10)
- `search` (string): Búsqueda por nombre o username
- `rol` (string): Filtrar por rol
- `estado` (string): Filtrar por estado

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "username": "admin",
      "nombre": "Administrador",
      "apellido": "Sistema",
      "email": "admin@ejemplo.com",
      "estado": "activo",
      "rol": "Administrador",
      "perfil": "Administrador del Sistema",
      "ultimo_acceso": "2025-10-13T10:30:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "pages": 1
  }
}
```

#### `POST /api/users`
Crear un nuevo usuario.

**Request:**
```json
{
  "username": "nuevo_usuario",
  "nombre": "Juan",
  "apellido": "Pérez",
  "email": "juan@ejemplo.com",
  "password": "password123",
  "rol_id": 2,
  "perfil_id": 2
}
```

**Response:**
```json
{
  "success": true,
  "message": "Usuario creado exitosamente",
  "data": {
    "id": 2,
    "username": "nuevo_usuario",
    "nombre": "Juan",
    "apellido": "Pérez",
    "email": "juan@ejemplo.com",
    "estado": "activo"
  }
}
```

#### `GET /api/users/:id`
Obtener un usuario específico.

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "username": "admin",
    "nombre": "Administrador",
    "apellido": "Sistema",
    "email": "admin@ejemplo.com",
    "estado": "activo",
    "rol": "Administrador",
    "perfil": "Administrador del Sistema"
  }
}
```

#### `PUT /api/users/:id`
Actualizar un usuario.

**Request:**
```json
{
  "nombre": "Juan Carlos",
  "apellido": "Pérez",
  "email": "juan.carlos@ejemplo.com"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Usuario actualizado exitosamente",
  "data": {
    "id": 2,
    "nombre": "Juan Carlos",
    "apellido": "Pérez",
    "email": "juan.carlos@ejemplo.com"
  }
}
```

#### `DELETE /api/users/:id`
Eliminar un usuario.

**Response:**
```json
{
  "success": true,
  "message": "Usuario eliminado exitosamente"
}
```

### Enrolamiento

#### `GET /api/enrolamiento/personas`
Obtener lista de personas registradas.

**Query Parameters:**
- `page` (number): Número de página
- `limit` (number): Elementos por página
- `search` (string): Búsqueda por nombre o documento
- `estado` (string): Filtrar por estado

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "nombre": "Juan",
      "apellido": "Pérez",
      "documento": "12345678",
      "tipo_documento": "RUN",
      "estado": "activo",
      "foto_url": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQ...",
      "foto_hikvision": true,
      "created_at": "2025-10-13T10:30:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "pages": 1
  }
}
```

#### `POST /api/enrolamiento/personas`
Crear una nueva persona.

**Request:**
```json
{
  "nombre": "María",
  "apellido": "González",
  "tipoDocumento": "RUN",
  "numeroDocumento": "87654321",
  "foto": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQ..."
}
```

**Response:**
```json
{
  "success": true,
  "message": "Persona creada exitosamente",
  "data": {
    "id": 2,
    "nombre": "María",
    "apellido": "González",
    "documento": "87654321",
    "tipo_documento": "RUN",
    "estado": "activo"
  }
}
```

#### `GET /api/enrolamiento/personas/:id`
Obtener una persona específica.

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "nombre": "Juan",
    "apellido": "Pérez",
    "documento": "12345678",
    "tipo_documento": "RUN",
    "estado": "activo",
    "foto_url": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQ..."
  }
}
```

#### `PUT /api/enrolamiento/personas/:id`
Actualizar una persona.

**Request:**
```json
{
  "nombre": "Juan Carlos",
  "apellido": "Pérez",
  "estado": "inactivo"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Persona actualizada exitosamente",
  "data": {
    "id": 1,
    "nombre": "Juan Carlos",
    "apellido": "Pérez",
    "estado": "inactivo"
  }
}
```

#### `DELETE /api/enrolamiento/personas/:id`
Eliminar una persona.

**Response:**
```json
{
  "success": true,
  "message": "Persona eliminada exitosamente"
}
```

### Hikvision

#### `GET /api/get-user-photo/:employeeNo`
Obtener foto de un usuario desde Hikvision.

**Response:**
```json
{
  "success": true,
  "photo_url": "http://10.167.255.186/LOCALS/pic/enrlFace/0/0000000001.jpg@WEB000000000435",
  "employee_no": "12345678"
}
```

#### `POST /api/create-user`
Crear usuario en Hikvision.

**Request:**
```json
{
  "employeeNo": "12345678",
  "name": "Juan Pérez",
  "gender": "male",
  "photoUrl": "http://localhost:5000/static/uploads/photo.jpg"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Usuario creado exitosamente en Hikvision",
  "employeeNo": "12345678"
}
```

#### `DELETE /api/delete-user/:employeeNo`
Eliminar usuario de Hikvision.

**Response:**
```json
{
  "success": true,
  "message": "Usuario eliminado exitosamente de Hikvision"
}
```

### Dashboard

#### `GET /api/access/dashboard-stats`
Obtener estadísticas del dashboard.

**Response:**
```json
{
  "success": true,
  "data": {
    "totalUsuarios": 150,
    "totalAccesos": 1250,
    "totalVisitas": 45,
    "visitasActivas": 12,
    "accesosHoy": 85,
    "accesosAyer": 92,
    "cambioAccesosHoy": -7.6,
    "cambioAccesosSemana": 15.2,
    "accesosSemanaPasada": 650
  }
}
```

#### `GET /api/access/heatmap`
Obtener datos del mapa de calor.

**Query Parameters:**
- `days` (number): Número de días (default: 7)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "hora": "08:00-11:59",
      "domingo": 0,
      "lunes": 15,
      "martes": 18,
      "miercoles": 22,
      "jueves": 19,
      "viernes": 16,
      "sabado": 3
    }
  ]
}
```

### Roles y Perfiles

#### `GET /api/roles`
Obtener lista de roles.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "nombre": "Administrador",
      "descripcion": "Acceso completo al sistema",
      "nivel_acceso": 10
    }
  ]
}
```

#### `GET /api/perfiles`
Obtener lista de perfiles.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "nombre": "Administrador del Sistema",
      "descripcion": "Perfil con acceso completo",
      "permisos": {
        "usuarios": ["create", "read", "update", "delete"],
        "enrolamiento": ["create", "read", "update", "delete"],
        "dashboard": ["read"]
      }
    }
  ]
}
```

## 📊 Códigos de Estado HTTP

- `200` - OK: Solicitud exitosa
- `201` - Created: Recurso creado exitosamente
- `400` - Bad Request: Error en la solicitud
- `401` - Unauthorized: No autenticado
- `403` - Forbidden: Sin permisos
- `404` - Not Found: Recurso no encontrado
- `409` - Conflict: Conflicto (ej: usuario ya existe)
- `500` - Internal Server Error: Error interno del servidor

## 🔒 Autenticación y Autorización

### JWT Token
El token JWT contiene:
```json
{
  "id": 1,
  "username": "admin",
  "rol": "Administrador",
  "perfil": "Administrador del Sistema",
  "iat": 1697208000,
  "exp": 1697294400
}
```

### Permisos
Los permisos se verifican basándose en el rol y perfil del usuario:
- `usuarios`: create, read, update, delete
- `enrolamiento`: create, read, update, delete
- `dashboard`: read
- `configuracion`: read, update

## 📝 Ejemplos de Uso

### JavaScript (Fetch)
```javascript
// Login
const response = await fetch('/api/auth/login', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    username: 'admin',
    password: 'password123'
  })
});

const data = await response.json();
const token = data.token;

// Usar token en siguientes requests
const usersResponse = await fetch('/api/users', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
});
```

### Python (Requests)
```python
import requests

# Login
response = requests.post('http://localhost:3001/api/auth/login', json={
    'username': 'admin',
    'password': 'password123'
})

token = response.json()['token']

# Usar token
headers = {'Authorization': f'Bearer {token}'}
users_response = requests.get('http://localhost:3001/api/users', headers=headers)
```

### cURL
```bash
# Login
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"password123"}'

# Usar token
curl -X GET http://localhost:3001/api/users \
  -H "Authorization: Bearer <token>"
```

## 🚨 Manejo de Errores

### Formato de Error
```json
{
  "success": false,
  "message": "Descripción del error",
  "error": "Detalles técnicos del error",
  "code": "ERROR_CODE"
}
```

### Códigos de Error Comunes
- `VALIDATION_ERROR`: Error de validación
- `AUTHENTICATION_ERROR`: Error de autenticación
- `AUTHORIZATION_ERROR`: Error de autorización
- `NOT_FOUND`: Recurso no encontrado
- `DUPLICATE_ENTRY`: Entrada duplicada
- `DATABASE_ERROR`: Error de base de datos
- `EXTERNAL_SERVICE_ERROR`: Error de servicio externo

## 📈 Rate Limiting

La API implementa rate limiting para prevenir abuso:
- **Límite**: 100 requests por 15 minutos por IP
- **Headers de respuesta**:
  - `X-RateLimit-Limit`: Límite total
  - `X-RateLimit-Remaining`: Requests restantes
  - `X-RateLimit-Reset`: Tiempo de reset

## 🔄 Webhooks

### Eventos Disponibles
- `user.created`: Usuario creado
- `user.updated`: Usuario actualizado
- `user.deleted`: Usuario eliminado
- `persona.created`: Persona creada
- `persona.updated`: Persona actualizada
- `access.granted`: Acceso concedido
- `access.denied`: Acceso denegado

### Formato de Webhook
```json
{
  "event": "user.created",
  "timestamp": "2025-10-13T10:30:00Z",
  "data": {
    "id": 1,
    "username": "nuevo_usuario",
    "nombre": "Juan",
    "apellido": "Pérez"
  }
}
```
