'use strict';
const passwordHash = require('password-hash');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const hashedPassword = passwordHash.generate('password123');
    const now = new Date();

    const users = [
      {
        name: 'Admin MotoCare',
        email: 'admin@motocare.com',
        password: hashedPassword,
        role: 'admin',
        created_at: now,
        updated_at: now
      },
      {
        name: 'Rian Customer',
        email: 'customer@motocare.com',
        password: hashedPassword,
        role: 'customer',
        created_at: now,
        updated_at: now
      },
      {
        name: 'Budi Mechanic',
        email: 'mechanic@motocare.com',
        password: hashedPassword,
        role: 'mechanic',
        created_at: now,
        updated_at: now
      }
    ];

    await queryInterface.bulkInsert('users', users, {});
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('users', null, {});
  }
};
