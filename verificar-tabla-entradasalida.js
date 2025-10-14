const { Pool } = require('pg');
require('dotenv').config({ path: './api/.env' });

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'password123',
  database: process.env.DB_NAME || 'control_acc_DB',
  port: process.env.DB_PORT || 5434,
});

async function verificarTablas() {
  try {
    console.log('🔍 Verificando tablas en la base de datos...');
    
    // Listar todas las tablas
    const tablas = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name;
    `);
    
    console.log('📋 Tablas encontradas:');
    tablas.rows.forEach((tabla, index) => {
      console.log(`${index + 1}. ${tabla.table_name}`);
    });
    
    // Verificar si existe la tabla entradasalida
    const existeEntradasalida = tablas.rows.find(tabla => tabla.table_name === 'entradasalida');
    
    if (!existeEntradasalida) {
      console.log('\n❌ La tabla "entradasalida" no existe.');
      console.log('🔧 Creando tabla entradasalida...');
      
      await pool.query(`
        CREATE TABLE IF NOT EXISTS entradasalida (
          id SERIAL PRIMARY KEY,
          rut VARCHAR(20) NOT NULL,
          fechahora TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          I_O VARCHAR(10) NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
      `);
      
      console.log('✅ Tabla entradasalida creada exitosamente');
    } else {
      console.log('\n✅ La tabla "entradasalida" existe');
      
      // Verificar estructura de la tabla
      const estructura = await pool.query(`
        SELECT column_name, data_type, is_nullable
        FROM information_schema.columns
        WHERE table_name = 'entradasalida'
        ORDER BY ordinal_position;
      `);
      
      console.log('📊 Estructura de la tabla entradasalida:');
      estructura.rows.forEach(col => {
        console.log(`   - ${col.column_name}: ${col.data_type} (${col.is_nullable === 'YES' ? 'nullable' : 'not null'})`);
      });
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await pool.end();
  }
}

verificarTablas();





