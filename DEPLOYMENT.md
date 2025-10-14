# Guía de Despliegue

Esta guía te ayudará a desplegar el Sistema de Control de Acceso en diferentes entornos.

## 🚀 Despliegue con Docker (Recomendado)

### Requisitos
- Docker
- Docker Compose
- Git

### Pasos

1. **Clonar el repositorio**
```bash
git clone https://github.com/tu-usuario/control-acceso.git
cd control-acceso
```

2. **Configurar variables de entorno**
```bash
cp env.example .env
# Editar .env con tus configuraciones
```

3. **Construir y ejecutar**
```bash
docker-compose up -d
```

4. **Verificar el despliegue**
```bash
docker-compose ps
docker-compose logs -f
```

## 🖥️ Despliegue Manual

### Requisitos
- Node.js 18+
- PostgreSQL 13+
- Python 3.9+
- Nginx (opcional)

### Pasos

1. **Preparar el servidor**
```bash
# Actualizar sistema
sudo apt update && sudo apt upgrade -y

# Instalar Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Instalar PostgreSQL
sudo apt install postgresql postgresql-contrib

# Instalar Python
sudo apt install python3 python3-pip
```

2. **Configurar la base de datos**
```bash
# Crear usuario y base de datos
sudo -u postgres psql
CREATE USER admin WITH PASSWORD 'password123';
CREATE DATABASE control_acc_DB OWNER admin;
GRANT ALL PRIVILEGES ON DATABASE control_acc_DB TO admin;
\q
```

3. **Desplegar la aplicación**
```bash
# Clonar repositorio
git clone https://github.com/tu-usuario/control-acceso.git
cd control-acceso

# Instalar dependencias
npm run install:all

# Configurar variables de entorno
cp env.example .env
# Editar .env

# Inicializar base de datos
npm run db:init

# Construir frontend
npm run build
```

4. **Configurar servicios del sistema**
```bash
# Crear archivo de servicio para backend
sudo nano /etc/systemd/system/control-acceso-backend.service
```

```ini
[Unit]
Description=Control Acceso Backend
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/path/to/control-acceso/backend
ExecStart=/usr/bin/node src/index.js
Restart=always
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
```

```bash
# Crear archivo de servicio para Flask
sudo nano /etc/systemd/system/control-acceso-flask.service
```

```ini
[Unit]
Description=Control Acceso Flask
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/path/to/control-acceso/frontend/src/components/enrolamiento
ExecStart=/usr/bin/python3 app.py
Restart=always
Environment=FLASK_ENV=production

[Install]
WantedBy=multi-user.target
```

5. **Iniciar servicios**
```bash
sudo systemctl daemon-reload
sudo systemctl enable control-acceso-backend
sudo systemctl enable control-acceso-flask
sudo systemctl start control-acceso-backend
sudo systemctl start control-acceso-flask
```

## 🌐 Configuración de Nginx

### Archivo de configuración
```nginx
server {
    listen 80;
    server_name tu-dominio.com;

    # Frontend
    location / {
        root /path/to/control-acceso/frontend/build;
        index index.html;
        try_files $uri $uri/ /index.html;
    }

    # Backend API
    location /api/ {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Flask Hikvision
    location /hikvision/ {
        proxy_pass http://localhost:5000/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## 🔒 Configuración de SSL

### Con Let's Encrypt
```bash
# Instalar Certbot
sudo apt install certbot python3-certbot-nginx

# Obtener certificado
sudo certbot --nginx -d tu-dominio.com

# Verificar renovación automática
sudo certbot renew --dry-run
```

## 📊 Monitoreo

### Logs
```bash
# Ver logs del backend
sudo journalctl -u control-acceso-backend -f

# Ver logs de Flask
sudo journalctl -u control-acceso-flask -f

# Ver logs de Nginx
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

### Monitoreo de recursos
```bash
# Instalar htop
sudo apt install htop

# Monitorear procesos
htop

# Monitorear espacio en disco
df -h

# Monitorear memoria
free -h
```

## 🔄 Actualizaciones

### Con Docker
```bash
# Detener servicios
docker-compose down

# Actualizar código
git pull origin main

# Reconstruir y ejecutar
docker-compose up -d --build
```

### Manual
```bash
# Detener servicios
sudo systemctl stop control-acceso-backend
sudo systemctl stop control-acceso-flask

# Actualizar código
git pull origin main

# Instalar nuevas dependencias
npm run install:all

# Reconstruir frontend
npm run build

# Reiniciar servicios
sudo systemctl start control-acceso-backend
sudo systemctl start control-acceso-flask
```

## 🚨 Resolución de Problemas

### Problemas comunes

1. **Puerto en uso**
```bash
# Encontrar proceso usando el puerto
sudo lsof -i :3001
sudo lsof -i :3000
sudo lsof -i :5000

# Matar proceso
sudo kill -9 <PID>
```

2. **Error de base de datos**
```bash
# Verificar conexión
psql -h localhost -U admin -d control_acc_DB

# Reiniciar PostgreSQL
sudo systemctl restart postgresql
```

3. **Error de permisos**
```bash
# Cambiar propietario
sudo chown -R www-data:www-data /path/to/control-acceso

# Cambiar permisos
sudo chmod -R 755 /path/to/control-acceso
```

## 📈 Optimización

### Base de datos
```sql
-- Crear índices para mejorar rendimiento
CREATE INDEX idx_residentes_documento ON residentes(documento);
CREATE INDEX idx_usuarios_username ON usuarios(username);
CREATE INDEX idx_logs_acceso_timestamp ON logs_acceso(timestamp);
```

### Nginx
```nginx
# Configuración de cache
location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}

# Compresión
gzip on;
gzip_vary on;
gzip_min_length 1024;
gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json;
```

## 🔐 Seguridad

### Firewall
```bash
# Configurar UFW
sudo ufw enable
sudo ufw allow 22
sudo ufw allow 80
sudo ufw allow 443
sudo ufw deny 3001
sudo ufw deny 5000
```

### Backup
```bash
# Script de backup
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
pg_dump -h localhost -U admin control_acc_DB > backup_$DATE.sql
tar -czf backup_$DATE.tar.gz backup_$DATE.sql
rm backup_$DATE.sql
```

## 📞 Soporte

Para soporte técnico:
- Email: [tu-email@ejemplo.com](mailto:tu-email@ejemplo.com)
- GitHub Issues: [Crear issue](https://github.com/tu-usuario/control-acceso/issues)
