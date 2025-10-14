const { Residente, User, sequelize } = require('./backend/src/models');
require('dotenv').config({ path: './backend/.env' });

// Función para crear el residente específico
const crearResidenteRodrigo = async () => {
  try {
    console.log('🏠 Creando residente Rodrigo Escobar Moneta...');

    // Obtener el usuario admin para asignar como creador
    const adminUser = await User.findOne({ where: { username: 'admin' } });
    const createdBy = adminUser ? adminUser.id : null;

    // Crear el residente con los datos específicos
    const residente = await Residente.create({
      nombre: 'Rodrigo',
      apellido_paterno: 'Escobar',
      apellido_materno: 'Moneta',
      tipo_documento: 'RUN',
      documento: '12854313-9',
      email: 'rodrigo.escobar@email.com', // Email de ejemplo
      telefono: '+56912345678', // Teléfono de ejemplo
      direccion: 'Departamento 101', // Dirección de ejemplo
      estado: 'activo',
      tipo_residente: 'propietario', // Asumiendo que es propietario
      created_by: createdBy
    });

    console.log('✅ Residente creado exitosamente:');
    console.log(`   ID: ${residente.id}`);
    console.log(`   Nombre completo: ${residente.nombre} ${residente.apellido_paterno} ${residente.apellido_materno}`);
    console.log(`   RUT: ${residente.documento}`);
    console.log(`   Tipo: ${residente.tipo_residente}`);
    console.log(`   Estado: ${residente.estado}`);
    console.log(`   Email: ${residente.email}`);
    console.log(`   Teléfono: ${residente.telefono}`);
    console.log(`   Dirección: ${residente.direccion}`);
    console.log(`   Fecha de creación: ${residente.created_at}`);

    return residente;

  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      console.error('❌ Error: Ya existe un residente con el RUT 12854313-9');
      
      // Buscar el residente existente
      const residenteExistente = await Residente.findOne({
        where: { documento: '12854313-9' }
      });
      
      if (residenteExistente) {
        console.log('📋 Residente existente encontrado:');
        console.log(`   ID: ${residenteExistente.id}`);
        console.log(`   Nombre: ${residenteExistente.nombre} ${residenteExistente.apellido_paterno} ${residenteExistente.apellido_materno}`);
        console.log(`   RUT: ${residenteExistente.documento}`);
        console.log(`   Estado: ${residenteExistente.estado}`);
      }
    } else {
      console.error('❌ Error creando residente:', error.message);
      if (error.errors) {
        error.errors.forEach(err => {
          console.error(`   - ${err.path}: ${err.message}`);
        });
      }
    }
  } finally {
    await sequelize.close();
  }
};

// Función para buscar el residente
const buscarResidente = async () => {
  try {
    console.log('🔍 Buscando residente con RUT 12854313-9...');
    
    const residente = await Residente.findOne({
      where: { documento: '12854313-9' }
    });

    if (residente) {
      console.log('✅ Residente encontrado:');
      console.log(`   ID: ${residente.id}`);
      console.log(`   Nombre completo: ${residente.nombre} ${residente.apellido_paterno} ${residente.apellido_materno}`);
      console.log(`   RUT: ${residente.documento}`);
      console.log(`   Tipo: ${residente.tipo_residente}`);
      console.log(`   Estado: ${residente.estado}`);
      console.log(`   Email: ${residente.email || 'No especificado'}`);
      console.log(`   Teléfono: ${residente.telefono || 'No especificado'}`);
      console.log(`   Dirección: ${residente.direccion || 'No especificada'}`);
    } else {
      console.log('❌ No se encontró residente con RUT 12854313-9');
    }

  } catch (error) {
    console.error('❌ Error buscando residente:', error.message);
  } finally {
    await sequelize.close();
  }
};

// Ejecutar según los argumentos
const ejecutar = async () => {
  const args = process.argv.slice(2);
  
  if (args.includes('--buscar') || args.includes('-b')) {
    await buscarResidente();
  } else {
    await crearResidenteRodrigo();
  }
};

// Ejecutar si se llama directamente
if (require.main === module) {
  ejecutar();
}

module.exports = {
  crearResidenteRodrigo,
  buscarResidente
};





