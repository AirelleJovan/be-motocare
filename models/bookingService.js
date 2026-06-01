'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class BookingService extends Model {
    static associate(models) {
      BookingService.belongsTo(models.Booking, { foreignKey: 'booking_id' });
      BookingService.belongsTo(models.Service, { foreignKey: 'service_id', as: 'service' });
    }
  }

  BookingService.init({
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
    serviceId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'service_id'
    }
  }, {
    sequelize,
    modelName: 'BookingService',
    tableName: 'booking_services',
    timestamps: false,
    underscored: true
  });

  return BookingService;
};
