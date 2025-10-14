# Ejemplos de API para Visitas usando cURL

## 1. Hacer Login y obtener token

```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "admin123"
  }'
```

**Respuesta esperada:**
```json
{
  "success": true,
  "message": "Login exitoso",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": { ... }
}
```

## 2. Crear una visita nueva

**Nota:** Reemplaza `TU_TOKEN_AQUI` con el token obtenido en el login.

```bash
curl -X POST http://localhost:3001/api/visitas \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TU_TOKEN_AQUI" \
  -d '{
    "nombre": "Juan",
    "apellido_paterno": "Pérez",
    "apellido_materno": "González",
    "documento": "12345678-9",
    "departamento": "Departamento 101",
    "ingreso_vehiculo": false,
    "observaciones": "Visita de cortesía"
  }'
```

## 3. Crear visita con vehículo

```bash
curl -X POST http://localhost:3001/api/visitas \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TU_TOKEN_AQUI" \
  -d '{
    "nombre": "María",
    "apellido_paterno": "López",
    "documento": "98765432-1",
    "departamento": "Departamento 205",
    "ingreso_vehiculo": true,
    "observaciones": "Visita con vehículo - Patente ABC123"
  }'
```

## 4. Crear visita mínima (solo campos requeridos)

```bash
curl -X POST http://localhost:3001/api/visitas \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TU_TOKEN_AQUI" \
  -d '{
    "nombre": "Carlos",
    "apellido_paterno": "Rodríguez",
    "documento": "11223344-5"
  }'
```

## 5. Obtener todas las visitas

```bash
curl -X GET http://localhost:3001/api/visitas \
  -H "Authorization: Bearer TU_TOKEN_AQUI"
```

## 6. Obtener una visita específica por ID

```bash
curl -X GET http://localhost:3001/api/visitas/1 \
  -H "Authorization: Bearer TU_TOKEN_AQUI"
```

## 7. Marcar salida de una visita

```bash
curl -X PUT http://localhost:3001/api/visitas/1 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TU_TOKEN_AQUI" \
  -d '{
    "fecha_salida": "2025-10-07T18:30:00.000Z",
    "estado": "salida"
  }'
```

## 8. Buscar visitas por estado

```bash
curl -X GET "http://localhost:3001/api/visitas?estado=ingreso" \
  -H "Authorization: Bearer TU_TOKEN_AQUI"
```

## 9. Buscar visitas con vehículo

```bash
curl -X GET "http://localhost:3001/api/visitas?ingreso_vehiculo=true" \
  -H "Authorization: Bearer TU_TOKEN_AQUI"
```

## 10. Eliminar una visita

```bash
curl -X DELETE http://localhost:3001/api/visitas/1 \
  -H "Authorization: Bearer TU_TOKEN_AQUI"
```

---

## Campos disponibles para crear/actualizar visitas:

### Campos requeridos:
- `nombre`: Nombre de la visita (string, máx 100 caracteres)
- `apellido_paterno`: Apellido paterno (string, máx 100 caracteres)  
- `documento`: RUT o documento de identidad (string, máx 20 caracteres)

### Campos opcionales:
- `apellido_materno`: Apellido materno (string, máx 100 caracteres)
- `departamento`: Departamento a visitar (string, máx 100 caracteres)
- `ingreso_vehiculo`: Si ingresa con vehículo (boolean, default: false)
- `fecha_ingreso`: Fecha y hora de ingreso (datetime, default: ahora)
- `fecha_salida`: Fecha y hora de salida (datetime)
- `estado`: Estado de la visita (enum: 'ingreso', 'salida', 'cancelada', default: 'ingreso')
- `observaciones`: Comentarios adicionales (text)

---

## Respuestas típicas:

### Éxito al crear visita:
```json
{
  "success": true,
  "message": "Visita creada exitosamente",
  "data": {
    "id": 1,
    "nombre": "Juan",
    "apellido_paterno": "Pérez",
    "documento": "12345678-9",
    "estado": "ingreso",
    "fecha_ingreso": "2025-10-07T15:30:00.000Z",
    ...
  }
}
```

### Error de validación:
```json
{
  "success": false,
  "message": "Datos de entrada inválidos",
  "errors": [
    {
      "field": "nombre",
      "message": "El nombre es requerido"
    }
  ]
}
```

### Error de autenticación:
```json
{
  "success": false,
  "message": "Token no válido"
}
```





