const { DataTypes, Model } = require('sequelize');

module.exports = (sequelize) => {
  class EntradaSalida extends Model {
    static associate(models) {
      // Asociación con Residente por documento (RUT)
      EntradaSalida.belongsTo(models.Residente, { 
        foreignKey: 'rut', 
        targetKey: 'documento',
        as: 'residente'
      });
    }
  }

  EntradaSalida.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    rut: {
      type: DataTypes.STRING(20),
      allowNull: false,
      comment: 'RUT de la persona que ingresa o sale'
    },
    i_o: {
      type: DataTypes.ENUM('ENTRADA', 'SALIDA'),
      allowNull: false,
      comment: 'Tipo de evento: ENTRADA o SALIDA'
    },
    fecha: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      comment: 'Fecha y hora del evento'
    }
  }, {
    sequelize,
    modelName: 'EntradaSalida',
    tableName: 'entradasalida',
    timestamps: false // La tabla usa fecha en lugar de createdAt/updatedAt
  });

  return EntradaSalida;
};

