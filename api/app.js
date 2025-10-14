const express = require('express');
const { Pool } = require('pg');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 5000;

// Middlewares - ORDEN IMPORTANTE
app.use(express.json({ limit: '10mb' })); // Parsear JSON
app.use(express.urlencoded({ extended: true, limit: '10mb' })); // Parsear form data

// Middleware para parsear raw body si no hay Content-Type
app.use(express.text({ type: '*/*', limit: '10mb' }));

// Middleware para intentar parsear JSON manualmente si falla el parsing automático
app.use((req, res, next) => {
  // Si el body es un string, intentar parsearlo como JSON
  if (typeof req.body === 'string' && req.body.trim().startsWith('{')) {
    try {
      req.body = JSON.parse(req.body);
      console.log('✅ JSON parseado manualmente desde string');
    } catch (e) {
      console.log('⚠️ No se pudo parsear el body como JSON:', e.message);
    }
  }
  next();
});

// Middleware de logging para debug
app.use((req, res, next) => {
  console.log('📥 Request recibida:', {
    method: req.method,
    url: req.url,
    contentType: req.headers['content-type'],
    contentLength: req.headers['content-length'],
    bodyExists: !!req.body,
    bodyType: typeof req.body,
    bodyIsEmpty: req.body === '' || req.body === null || req.body === undefined,
    body: req.body,
    rawHeaders: req.rawHeaders
  });
  next();
});

// Configuración de la base de datos
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'password123',
  database: process.env.DB_NAME || 'control_acc_DB',
  port: process.env.DB_PORT || 5434,
});

// Middleware de validación mejorado
const validarEventLog = (req, res, next) => {
  console.log('🔍 Validando request:', {
    body: req.body,
    headers: req.headers['content-type'],
    method: req.method,
    url: req.url
  });
  
  // Verificar que req.body existe y no es null/undefined
  if (!req.body || req.body === null || req.body === undefined) {
    console.log('❌ req.body es undefined, null o vacío:', req.body);
    return res.status(400).json({ 
      error: "Body de la petición vacío",
      debug: {
        bodyExists: !!req.body,
        bodyType: typeof req.body,
        contentType: req.headers['content-type']
      }
    });
  }
  
  // Verificar que req.body es un objeto
  if (typeof req.body !== 'object') {
    console.log('❌ req.body no es un objeto:', typeof req.body);
    return res.status(400).json({ 
      error: "Body debe ser un objeto JSON",
      debug: {
        bodyType: typeof req.body,
        body: req.body
      }
    });
  }
  
  const payload = req.body.event_log;
  
  if (!payload) {
    console.log('❌ Falta el campo event_log en:', req.body);
    return res.status(400).json({ 
      error: "Falta el campo 'event_log'",
      debug: {
        receivedFields: Object.keys(req.body),
        body: req.body
      }
    });
  }
  
  try {
    JSON.parse(payload);
    console.log('✅ event_log válido');
    next();
  } catch (error) {
    console.log('❌ JSON inválido:', error.message);
    return res.status(400).json({ 
      error: "JSON inválido en event_log",
      debug: {
        payload: payload,
        parseError: error.message
      }
    });
  }
};

// Función común para procesar eventos
async function procesarEvento(req, res, tipo) {
  try {
    const payload = req.body.event_log;
    const datosDiccionario = JSON.parse(payload);
    const event = datosDiccionario.AccessControllerEvent || {};
    const majorEventType = event.majorEventType;
    const subEventType = event.subEventType;

    if (majorEventType === 5 && subEventType === 75) {
      const rut = event.employeeNoString || "Desconocido";
      const fecha = new Date().toISOString().slice(0, 19).replace('T', ' ');

      try {
        const client = await pool.connect();
        try {
          const sql = "INSERT INTO entradasalida (rut, i_o) VALUES ($1, $2)";
         console.log('pasoooo1');
          const val = [rut,  tipo];
          await client.query(sql, val);
          console.log(`Evento ${tipo} registrado para RUT: ${rut}`);
        } finally {
          client.release();
        }
      } catch (dbError) {
        console.error('Error DB:', dbError);
        return res.status(500).json({ error: `Error en la base de datos: ${dbError.message}` });
      }
      return res.status(200).send("ArmySistem");
    }

    return res.status(200).json({ message: "Evento recibido" });
  } catch (error) {
    console.error('Error general:', error);
    return res.status(400).json({ error: error.message });
  }
}

// Rutas
app.post('/entrada', validarEventLog, (req, res) => procesarEvento(req, res, 'ENTRADA'));
app.post('/salida', validarEventLog, (req, res) => procesarEvento(req, res, 'SALIDA'));

// Endpoint de prueba para debug
app.post('/test-body', (req, res) => {
  console.log('🧪 Test endpoint - req.body:', req.body);
  res.json({
    success: true,
    receivedBody: req.body,
    bodyType: typeof req.body,
    bodyExists: !!req.body,
    headers: req.headers
  });
});

app.get("/sa", (req, res) => {
  res.send("paso1sss");
});
app.get("/hello", (req, res) => {
  res.send("Elmer");
});

// Manejo de errores global
app.use((error, req, res, next) => {
  console.error('Error global:', error);
  res.status(500).json({ 
    error: 'Error interno del servidor'
  });
});

// Ruta no encontrada
app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});
app.listen(port, '0.0.0.0', () => {
  console.log(`Servidor ejecutándose en el puerto ${port}`);
});