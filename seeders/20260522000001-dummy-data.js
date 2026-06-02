'use strict'
const passwordHash = require('password-hash')

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const hashedPassword = passwordHash.generate('password123')
    const now = new Date()

    const users = [
      {
        name: 'Admin MotoCare',
        email: 'admin@motocare.com',
        password: hashedPassword,
        role: 'admin',
        phone_number: '081234567890',
        address: 'Jl. Raya Sudirman No. 12, Jakarta',
        created_at: now,
        updated_at: now
      },
      {
        name: 'Rian Customer',
        email: 'customer@motocare.com',
        password: hashedPassword,
        role: 'customer',
        phone_number: '085712345678',
        address: 'Jl. Pemuda No. 45, Bandung',
        created_at: now,
        updated_at: now
      },
      {
        name: 'Budi Mechanic',
        email: 'mechanic@motocare.com',
        password: hashedPassword,
        role: 'mechanic',
        phone_number: '089987654321',
        address: 'Jl. Merdeka No. 89, Surabaya',
        created_at: now,
        updated_at: now
      }
    ]

    await queryInterface.bulkInsert('users', users, {})
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('users', null, {})
  }
}
