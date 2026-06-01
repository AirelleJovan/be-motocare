'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Motorcycle extends Model {
    static associate(models) {
      Motorcycle.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
      Motorcycle.hasMany(models.Booking, { foreignKey: 'motorcycle_id', as: 'bookings' });
      Motorcycle.hasMany(models.ServiceRecord, { foreignKey: 'motorcycle_id', as: 'serviceRecords' });
    }
  }

  Motorcycle.init({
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
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    brand: {
      type: DataTypes.STRING,
      allowNull: false
    },
    plateNumber: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'plate_number'
    },
    cc: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    year: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    imageUrl: {
      type: DataTypes.STRING,
      allowNull: true,
      field: 'image_url'
    }
  }, {
    sequelize,
    modelName: 'Motorcycle',
    tableName: 'motorcycles',
    underscored: true
  });

  return Motorcycle;
};
