const axios = require('axios');

// Función para probar el endpoint /entrada
async function probarEntrada() {
  try {
    console.log('🚪 Probando endpoint /entrada...');
    
    const eventData = {
      event_log: JSON.stringify({
        AccessControllerEvent: {
          majorEventType: 5,
          subEventType: 75,
          employeeNoString: "12854313-9"  // RUT de Rodrigo Escobar Moneta
        }
      })
    };
    
    console.log('📤 Enviando datos:', JSON.stringify(eventData, null, 2));
    
    const response = await axios.post('http://localhost:5000/entrada', eventData, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log('✅ Respuesta exitosa:', response.status);
    console.log('📥 Datos recibidos:', response.data);
    
  } catch (error) {
    if (error.response) {
      console.error('❌ Error del servidor:', error.response.status);
      console.error('📄 Mensaje:', error.response.data);
    } else {
      console.error('❌ Error de conexión:', error.message);
    }
  }
}

// Función para probar el endpoint /salida
async function probarSalida() {
  try {
    console.log('\n🚪 Probando endpoint /salida...');
    
    const eventData = {
      event_log: JSON.stringify({
        AccessControllerEvent: {
          majorEventType: 5,
          subEventType: 75,
          employeeNoString: "12854313-9"  // RUT de Rodrigo Escobar Moneta
        }
      })
    };
    
    console.log('📤 Enviando datos:', JSON.stringify(eventData, null, 2));
    
    const response = await axios.post('http://localhost:5000/salida', eventData, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log('✅ Respuesta exitosa:', response.status);
    console.log('📥 Datos recibidos:', response.data);
    
  } catch (error) {
    if (error.response) {
      console.error('❌ Error del servidor:', error.response.status);
      console.error('📄 Mensaje:', error.response.data);
    } else {
      console.error('❌ Error de conexión:', error.message);
    }
  }
}

// Ejecutar las pruebas
async function ejecutarPruebas() {
  console.log('🧪 === PRUEBAS DE ENDPOINTS DE ENTRADA/SALIDA ===\n');
  
  await probarEntrada();
  await probarSalida();
  
  console.log('\n🎯 Pruebas completadas');
}

ejecutarPruebas();





