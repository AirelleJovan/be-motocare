'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Service extends Model {
    static associate(models) {
      Service.belongsToMany(models.Booking, {
        through: models.BookingService,
        foreignKey: 'service_id',
        otherKey: 'booking_id',
        as: 'bookings'
      });
      Service.hasMany(models.BookingService, { foreignKey: 'service_id' });
    }
  }

  Service.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    }
  }, {
    sequelize,
    modelName: 'Service',
    tableName: 'services',
    underscored: true
  });

  return Service;
};
