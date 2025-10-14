# Política de Seguridad

## Versiones Soportadas

Usa esta sección para informar a las personas sobre qué versiones de tu proyecto están
actualmente siendo soportadas con actualizaciones de seguridad.

| Versión | Soportada          |
| ------- | ------------------ |
| 1.0.x   | :white_check_mark: |
| < 1.0   | :x:                |

## Reportar una Vulnerabilidad

Si descubres una vulnerabilidad de seguridad, por favor sigue estos pasos:

### 1. No crear un issue público
**NO** crees un issue público para reportar vulnerabilidades de seguridad.

### 2. Contactar directamente
Envía un email a: [tu-email@ejemplo.com](mailto:tu-email@ejemplo.com)

### 3. Incluir información detallada
En tu reporte, por favor incluye:
- Descripción detallada de la vulnerabilidad
- Pasos para reproducir el problema
- Impacto potencial de la vulnerabilidad
- Cualquier información adicional relevante

### 4. Tiempo de respuesta
- **Respuesta inicial**: Dentro de 48 horas
- **Actualización de estado**: Dentro de 7 días
- **Resolución**: Dentro de 30 días (dependiendo de la complejidad)

### 5. Proceso de divulgación
- Investigaremos el reporte
- Desarrollaremos una solución
- Coordinaremos la divulgación responsable
- Publicaremos una actualización de seguridad

## Mejores Prácticas de Seguridad

### Para Desarrolladores
- Mantén las dependencias actualizadas
- Usa herramientas de análisis de seguridad
- Implementa validación de entrada
- Sigue principios de seguridad por diseño
- Realiza pruebas de penetración regulares

### Para Usuarios
- Mantén el sistema actualizado
- Usa contraseñas seguras
- Habilita autenticación de dos factores
- Monitorea los logs de acceso
- Reporta actividades sospechosas

## Herramientas de Seguridad

### Análisis de Dependencias
```bash
# Backend
cd backend
npm audit

# Frontend
cd frontend
npm audit

# Python
cd frontend/src/components/enrolamiento
pip-audit
```

### Análisis de Código
```bash
# ESLint con reglas de seguridad
npm run lint

# Análisis estático
npm run security-scan
```

## Configuración de Seguridad

### Variables de Entorno
- Nunca commitees archivos `.env`
- Usa secretos seguros para JWT
- Configura CORS apropiadamente
- Usa HTTPS en producción

### Base de Datos
- Usa conexiones encriptadas
- Implementa backup regular
- Configura usuarios con permisos mínimos
- Monitorea accesos a la base de datos

### API
- Implementa rate limiting
- Valida todas las entradas
- Usa autenticación JWT
- Logs de auditoría completos

## Contacto

Para preguntas sobre seguridad, contacta:
- Email: [tu-email@ejemplo.com](mailto:tu-email@ejemplo.com)
- GitHub: [@tu-usuario](https://github.com/tu-usuario)

## Agradecimientos

Agradecemos a todos los investigadores de seguridad que reportan vulnerabilidades de manera responsable.
