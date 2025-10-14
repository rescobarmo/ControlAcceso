const axios = require('axios');

// Configuración de la API
const api = axios.create({
  baseURL: 'http://localhost:3001',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Función para hacer login y obtener token
async function login() {
  try {
    const response = await api.post('/api/auth/login', {
      username: 'admin',
      password: 'admin123'
    });
    
    if (response.data.success) {
      const token = response.data.token;
      // Configurar el token para futuras requests
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      console.log('✅ Login exitoso');
      return token;
    }
  } catch (error) {
    console.error('❌ Error en login:', error.response?.data || error.message);
    throw error;
  }
}

// Función para crear una visita usando la API
async function crearVisita(datosVisita) {
  try {
    const response = await api.post('/api/visitas', datosVisita);
    console.log('✅ Visita creada:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Error creando visita:', error.response?.data || error.message);
    throw error;
  }
}

// Función para obtener todas las visitas
async function obtenerVisitas() {
  try {
    const response = await api.get('/api/visitas');
    console.log('📋 Visitas obtenidas:', response.data.length, 'registros');
    return response.data;
  } catch (error) {
    console.error('❌ Error obteniendo visitas:', error.response?.data || error.message);
    throw error;
  }
}

// Función para actualizar una visita (marcar salida)
async function marcarSalida(visitaId) {
  try {
    const response = await api.put(`/api/visitas/${visitaId}`, {
      fecha_salida: new Date().toISOString(),
      estado: 'salida'
    });
    console.log('✅ Salida marcada para visita:', visitaId);
    return response.data;
  } catch (error) {
    console.error('❌ Error marcando salida:', error.response?.data || error.message);
    throw error;
  }
}

// Ejemplos de uso
async function ejecutarEjemplosAPI() {
  try {
    console.log('🚀 Iniciando ejemplos de API de visitas...\n');

    // 1. Hacer login
    await login();

    // 2. Crear visitas de ejemplo
    console.log('\n📝 Creando visitas de ejemplo...');

    const visita1 = await crearVisita({
      nombre: 'Pedro',
      apellido_paterno: 'Sánchez',
      apellido_materno: 'López',
      documento: '12345678-0',
      departamento: 'Departamento 101',
      ingreso_vehiculo: false,
      observaciones: 'Visita creada via API'
    });

    const visita2 = await crearVisita({
      nombre: 'Carmen',
      apellido_paterno: 'Morales',
      documento: '98765432-1',
      departamento: 'Departamento 205',
      ingreso_vehiculo: true,
      observaciones: 'Visita con vehículo - Patente XYZ789'
    });

    const visita3 = await crearVisita({
      nombre: 'Roberto',
      apellido_paterno: 'Silva',
      apellido_materno: 'González',
      documento: '11223344-5',
      departamento: 'Departamento 310',
      ingreso_vehiculo: false,
      observaciones: 'Visita de trabajo'
    });

    // 3. Obtener todas las visitas
    console.log('\n📋 Obteniendo todas las visitas...');
    const visitas = await obtenerVisitas();

    // 4. Mostrar las últimas 5 visitas
    console.log('\n📊 Últimas 5 visitas:');
    visitas.slice(0, 5).forEach((visita, index) => {
      console.log(`${index + 1}. ${visita.nombre} ${visita.apellido_paterno}`);
      console.log(`   Documento: ${visita.documento}`);
      console.log(`   Departamento: ${visita.departamento || 'N/A'}`);
      console.log(`   Estado: ${visita.estado}`);
      console.log(`   Vehículo: ${visita.ingreso_vehiculo ? 'Sí' : 'No'}`);
      console.log('   ---');
    });

    // 5. Marcar salida de la primera visita creada
    if (visita1 && visita1.data && visita1.data.id) {
      console.log('\n🚪 Marcando salida de la primera visita...');
      await marcarSalida(visita1.data.id);
    }

    console.log('\n✨ Ejemplos de API completados exitosamente!');

  } catch (error) {
    console.error('❌ Error en ejemplos de API:', error.message);
  }
}

// Función para mostrar ejemplos de datos
function mostrarEjemplosDatos() {
  console.log('\n📋 Ejemplos de datos para crear visitas:\n');

  console.log('🔹 Ejemplo 1 - Visita básica:');
  console.log(JSON.stringify({
    nombre: 'Juan',
    apellido_paterno: 'Pérez',
    apellido_materno: 'González',
    documento: '12345678-9',
    departamento: 'Departamento 101',
    ingreso_vehiculo: false,
    observaciones: 'Visita de cortesía'
  }, null, 2));

  console.log('\n🔹 Ejemplo 2 - Visita con vehículo:');
  console.log(JSON.stringify({
    nombre: 'María',
    apellido_paterno: 'López',
    documento: '98765432-1',
    departamento: 'Departamento 205',
    ingreso_vehiculo: true,
    observaciones: 'Visita con vehículo - Patente ABC123'
  }, null, 2));

  console.log('\n🔹 Ejemplo 3 - Visita mínima (solo campos requeridos):');
  console.log(JSON.stringify({
    nombre: 'Carlos',
    apellido_paterno: 'Rodríguez',
    documento: '11223344-5'
  }, null, 2));

  console.log('\n📝 Campos disponibles:');
  console.log('- nombre (requerido): Nombre de la visita');
  console.log('- apellido_paterno (requerido): Apellido paterno');
  console.log('- apellido_materno (opcional): Apellido materno');
  console.log('- documento (requerido): RUT o documento de identidad');
  console.log('- departamento (opcional): Departamento a visitar');
  console.log('- ingreso_vehiculo (opcional): true/false');
  console.log('- observaciones (opcional): Comentarios adicionales');
  console.log('- fecha_ingreso (opcional): Se asigna automáticamente si no se especifica');
  console.log('- estado (opcional): "ingreso" por defecto');
}

// Ejecutar ejemplos si se llama directamente
if (require.main === module) {
  const args = process.argv.slice(2);
  
  if (args.includes('--datos') || args.includes('-d')) {
    mostrarEjemplosDatos();
  } else {
    ejecutarEjemplosAPI();
  }
}

module.exports = {
  login,
  crearVisita,
  obtenerVisitas,
  marcarSalida,
  mostrarEjemplosDatos
};





