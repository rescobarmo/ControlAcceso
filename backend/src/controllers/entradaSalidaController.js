const { EntradaSalida, Residente } = require('../models');
const { Op } = require('sequelize');
const sequelize = require('../config/database').sequelize;

const entradaSalidaController = {
  // Obtener todos los registros de entrada/salida
  async getAll(req, res) {
    try {
      const { page = 1, limit = 50, tipo, rut, fechaInicio, fechaFin } = req.query;
      const offset = (page - 1) * limit;
      
      // Construir filtros
      const where = {};
      
      if (tipo && ['ENTRADA', 'SALIDA'].includes(tipo.toUpperCase())) {
        where.i_o = tipo.toUpperCase();
      }
      
      if (rut) {
        where.rut = { [Op.like]: `%${rut}%` };
      }
      
      if (fechaInicio || fechaFin) {
        where.fecha = {};
        if (fechaInicio) {
          where.fecha[Op.gte] = new Date(fechaInicio);
        }
        if (fechaFin) {
          where.fecha[Op.lte] = new Date(fechaFin);
        }
      }

      const { count, rows: registros } = await EntradaSalida.findAndCountAll({
        where,
        include: [{
          model: Residente,
          as: 'residente',
          attributes: ['nombre', 'apellido_paterno', 'documento'],
          required: false // LEFT JOIN para incluir registros sin residente
        }],
        order: [['fecha', 'DESC']],
        limit: parseInt(limit),
        offset: parseInt(offset)
      });

      res.json({
        success: true,
        data: registros,
        pagination: {
          total: count,
          page: parseInt(page),
          pages: Math.ceil(count / limit),
          limit: parseInt(limit)
        }
      });
    } catch (error) {
      console.error('❌ Error obteniendo registros de entrada/salida:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        error: error.message
      });
    }
  },

  // Obtener registro por ID
  async getById(req, res) {
    try {
      const { id } = req.params;
      
      const registro = await EntradaSalida.findByPk(id);

      if (!registro) {
        return res.status(404).json({
          success: false,
          message: 'Registro no encontrado'
        });
      }

      res.json({
        success: true,
        data: registro
      });
    } catch (error) {
      console.error('❌ Error obteniendo registro:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        error: error.message
      });
    }
  },

  // Crear nuevo registro (aunque normalmente viene del dispositivo)
  async create(req, res) {
    try {
      const { rut, i_o } = req.body;

      if (!rut || !i_o) {
        return res.status(400).json({
          success: false,
          message: 'RUT y tipo de evento (i_o) son requeridos'
        });
      }

      if (!['ENTRADA', 'SALIDA'].includes(i_o.toUpperCase())) {
        return res.status(400).json({
          success: false,
          message: 'El tipo de evento debe ser ENTRADA o SALIDA'
        });
      }

      const nuevoRegistro = await EntradaSalida.create({
        rut,
        i_o: i_o.toUpperCase(),
        fechahora: new Date()
      });

      res.status(201).json({
        success: true,
        message: 'Registro creado exitosamente',
        data: nuevoRegistro
      });
    } catch (error) {
      console.error('❌ Error creando registro:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        error: error.message
      });
    }
  },

  // Obtener registros por RUT
  async getByRut(req, res) {
    try {
      const { rut } = req.params;
      const { page = 1, limit = 20 } = req.query;
      const offset = (page - 1) * limit;
      
      const { count, rows: registros } = await EntradaSalida.findAndCountAll({
        where: { rut },
        order: [['fechahora', 'DESC']],
        limit: parseInt(limit),
        offset: parseInt(offset)
      });

      res.json({
        success: true,
        data: registros,
        pagination: {
          total: count,
          page: parseInt(page),
          pages: Math.ceil(count / limit)
        }
      });
    } catch (error) {
      console.error('❌ Error obteniendo registros por RUT:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        error: error.message
      });
    }
  },

  // Obtener estadísticas
  async getStats(req, res) {
    try {
      const { dias = 7 } = req.query;
      
      const fechaInicio = new Date();
      fechaInicio.setDate(fechaInicio.getDate() - parseInt(dias));

      // Total de registros
      const totalRegistros = await EntradaSalida.count({
        where: {
          fecha: { [Op.gte]: fechaInicio }
        }
      });

      // Entradas
      const totalEntradas = await EntradaSalida.count({
        where: {
          i_o: 'ENTRADA',
          fecha: { [Op.gte]: fechaInicio }
        }
      });

      // Salidas
      const totalSalidas = await EntradaSalida.count({
        where: {
          i_o: 'SALIDA',
          fecha: { [Op.gte]: fechaInicio }
        }
      });

      // Registros de hoy
      const hoy = new Date();
      hoy.setHours(0, 0, 0, 0);
      
      const registrosHoy = await EntradaSalida.count({
        where: {
          fecha: { [Op.gte]: hoy }
        }
      });

      const entradasHoy = await EntradaSalida.count({
        where: {
          i_o: 'ENTRADA',
          fecha: { [Op.gte]: hoy }
        }
      });

      const salidasHoy = await EntradaSalida.count({
        where: {
          i_o: 'SALIDA',
          fecha: { [Op.gte]: hoy }
        }
      });

      // Personas únicas
      const personasUnicas = await EntradaSalida.findAll({
        attributes: [[sequelize.fn('DISTINCT', sequelize.col('rut')), 'rut']],
        where: {
          fecha: { [Op.gte]: fechaInicio }
        },
        raw: true
      });

      res.json({
        success: true,
        data: {
          periodo: {
            dias: parseInt(dias),
            desde: fechaInicio,
            hasta: new Date()
          },
          totales: {
            registros: totalRegistros,
            entradas: totalEntradas,
            salidas: totalSalidas,
            personasUnicas: personasUnicas.length
          },
          hoy: {
            registros: registrosHoy,
            entradas: entradasHoy,
            salidas: salidasHoy
          }
        }
      });
    } catch (error) {
      console.error('❌ Error obteniendo estadísticas:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        error: error.message
      });
    }
  },

  // Eliminar registro (opcional, solo para administradores)
  async delete(req, res) {
    try {
      const { id } = req.params;

      const registro = await EntradaSalida.findByPk(id);
      if (!registro) {
        return res.status(404).json({
          success: false,
          message: 'Registro no encontrado'
        });
      }

      await registro.destroy();

      res.json({
        success: true,
        message: 'Registro eliminado exitosamente'
      });
    } catch (error) {
      console.error('❌ Error eliminando registro:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        error: error.message
      });
    }
  }
};

module.exports = entradaSalidaController;

