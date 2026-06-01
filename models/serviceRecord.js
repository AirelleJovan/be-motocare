'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class ServiceRecord extends Model {
    static associate(models) {
      ServiceRecord.belongsTo(models.Booking, { foreignKey: 'booking_id', as: 'booking' });
      ServiceRecord.belongsTo(models.Motorcycle, { foreignKey: 'motorcycle_id', as: 'motorcycle' });
    }
  }

  ServiceRecord.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    bookingId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'booking_id'
    },
    motorcycleId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'motorcycle_id'
    },
    summary: {
      type: DataTypes.TEXT,
      allowNull: false
    }
  }, {
    sequelize,
    modelName: 'ServiceRecord',
    tableName: 'service_records',
    updatedAt: false,
    underscored: true
  });

  return ServiceRecord;
};
