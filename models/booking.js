'use strict'
const { Model } = require('sequelize')

module.exports = (sequelize, DataTypes) => {
  class Booking extends Model {
    static associate(models) {
      Booking.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' })
      Booking.belongsTo(models.Motorcycle, { foreignKey: 'motorcycle_id', as: 'motorcycle' })
      Booking.belongsTo(models.Schedule, { foreignKey: 'schedule_id', as: 'schedule' })
      Booking.belongsToMany(models.Service, {
        through: models.BookingService,
        foreignKey: 'booking_id',
        otherKey: 'service_id',
        as: 'services'
      })
      Booking.hasMany(models.BookingService, { foreignKey: 'booking_id', as: 'bookingServices' })
      Booking.hasOne(models.ServiceRecord, { foreignKey: 'booking_id', as: 'serviceRecord' })
      Booking.hasOne(models.Review, { foreignKey: 'booking_id', as: 'review' })
    }
  }

  Booking.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'user_id'
    },
    motorcycleId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'motorcycle_id'
    },
    scheduleId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'schedule_id'
    },
    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'pending'
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
    }
  }, {
    sequelize,
    modelName: 'Booking',
    tableName: 'bookings',
    underscored: true
  })

  return Booking
}
