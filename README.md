# Sistema de Control de Acceso

Sistema completo de control de acceso con integración a dispositivos Hikvision, desarrollado con React, Node.js, PostgreSQL y Flask.

## 🚀 Características

- **Frontend**: React con Material-UI
- **Backend**: Node.js con Express y Sequelize
- **Base de Datos**: PostgreSQL
- **Integración Hikvision**: Flask como proxy para dispositivos de control de acceso
- **Autenticación**: JWT con roles y perfiles
- **Gestión de Usuarios**: CRUD completo con fotos
- **Enrolamiento**: Registro de personas con fotos desde Hikvision
- **Dashboard**: Estadísticas y monitoreo en tiempo real

## 📋 Requisitos

- Node.js (v16 o superior)
- PostgreSQL (v12 o superior)
- Python (v3.8 o superior)
- Git

## 🛠️ Instalación

### 1. Clonar el repositorio
```bash
git clone https://github.com/tu-usuario/control-acceso.git
cd control-acceso
```

### 2. Configurar la base de datos
```bash
# Crear base de datos PostgreSQL
createdb control_acc_DB

# Configurar variables de entorno
cp env.example .env
# Editar .env con tus credenciales
```

### 3. Instalar dependencias

#### Backend
```bash
cd backend
npm install
```

#### Frontend
```bash
cd frontend
npm install
```

#### Flask (Hikvision)
```bash
cd frontend/src/components/enrolamiento
pip install -r requirements.txt
```

### 4. Inicializar la base de datos
```bash
cd database
node init_db.js
```

## 🚀 Ejecución

### Opción 1: Con Docker (Recomendado)
```bash
docker-compose up -d
```

### Opción 2: Manual
```bash
# Terminal 1: Backend
cd backend
npm start

# Terminal 2: Frontend
cd frontend
npm start

# Terminal 3: Flask Hikvision
cd frontend/src/components/enrolamiento
python app.py
```

## 🌐 URLs de Acceso

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **Flask Hikvision**: http://localhost:5000

## 📁 Estructura del Proyecto

```
control-acceso/
├── backend/                 # API Node.js
│   ├── src/
│   │   ├── controllers/     # Controladores
│   │   ├── models/         # Modelos Sequelize
│   │   ├── routes/         # Rutas API
│   │   └── config/         # Configuración
│   └── package.json
├── frontend/               # Aplicación React
│   ├── src/
│   │   ├── components/     # Componentes React
│   │   │   └── enrolamiento/
│   │   │       ├── app.py  # Flask Hikvision
│   │   │       └── hikvision_api.py
│   │   └── utils/          # Utilidades
│   └── package.json
├── database/               # Scripts de base de datos
│   ├── schema.sql         # Esquema inicial
│   └── migrations/        # Migraciones
├── docker-compose.yml     # Configuración Docker
└── README.md
```

## 🔧 Configuración

### Variables de Entorno (.env)
```env
# Base de Datos
DB_NAME=control_acc_DB
DB_USER=admin
DB_PASSWORD=password123
DB_HOST=localhost
DB_PORT=5434

# Backend
NODE_ENV=development
BACKEND_PORT=3001
JWT_SECRET=your-secret-key

# Frontend
REACT_APP_API_URL=http://localhost:3001
```

### Configuración Hikvision
Editar `frontend/src/components/enrolamiento/app.py`:
```python
HIKVISION_CONFIG = {
    'host': '10.167.255.186',  # IP del dispositivo
    'username': 'admin',
    'password': 'Nav3gador',
    'use_https': False
}
```

## 📊 Funcionalidades

### Dashboard
- Estadísticas en tiempo real
- Gráficos de acceso
- Mapa de calor de actividad
- Monitoreo de dispositivos

### Gestión de Usuarios
- CRUD completo de usuarios
- Roles y permisos
- Fotos de perfil
- Estados de usuario

### Enrolamiento
- Registro de personas
- Integración con Hikvision
- Captura de fotos
- Sincronización automática

### Control de Acceso
- Logs de acceso
- Bitácora de eventos
- Reportes de actividad
- Auditoría completa

## 🔐 Seguridad

- Autenticación JWT
- Roles y permisos granulares
- Validación de entrada
- Logs de auditoría
- CORS configurado

## 🐛 Solución de Problemas

### Error de Base de Datos
```bash
# Verificar conexión
psql -h localhost -p 5434 -U admin -d control_acc_DB

# Recrear base de datos
dropdb control_acc_DB
createdb control_acc_DB
```

### Error de Puerto en Uso
```bash
# Windows
netstat -ano | findstr :3001
taskkill /PID <PID> /F

# Linux/Mac
lsof -ti:3001 | xargs kill -9
```

### Error de Migración
```bash
# Ejecutar migración manual
cd database
node run-migration.js
```

## 📝 API Endpoints

### Autenticación
- `POST /api/auth/login` - Iniciar sesión
- `POST /api/auth/logout` - Cerrar sesión
- `GET /api/auth/me` - Obtener usuario actual

### Usuarios
- `GET /api/users` - Listar usuarios
- `POST /api/users` - Crear usuario
- `PUT /api/users/:id` - Actualizar usuario
- `DELETE /api/users/:id` - Eliminar usuario

### Enrolamiento
- `GET /api/enrolamiento/personas` - Listar personas
- `POST /api/enrolamiento/personas` - Crear persona
- `PUT /api/enrolamiento/personas/:id` - Actualizar persona
- `DELETE /api/enrolamiento/personas/:id` - Eliminar persona

### Hikvision
- `GET /api/get-user-photo/:employeeNo` - Obtener foto
- `POST /api/create-user` - Crear usuario en Hikvision
- `DELETE /api/delete-user/:employeeNo` - Eliminar usuario

## 🤝 Contribución

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para detalles.

## 👥 Autores

- **Tu Nombre** - *Desarrollo inicial* - [tu-usuario](https://github.com/tu-usuario)

## 🙏 Agradecimientos

- Material-UI por los componentes
- Sequelize por el ORM
- Flask por el proxy Hikvision
- React por el framework frontend