'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Schedule extends Model {
    static associate(models) {
      Schedule.hasMany(models.Booking, { foreignKey: 'schedule_id', as: 'bookings' });
    }
  }

  Schedule.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    date: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    time: {
      type: DataTypes.TIME,
      allowNull: false
    },
    quota: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 5
    },
    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'available'
    }
  }, {
    sequelize,
    modelName: 'Schedule',
    tableName: 'schedules',
    underscored: true
  });

  return Schedule;
};
