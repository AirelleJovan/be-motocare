const Validator = require("fastest-validator")
const v = new Validator()
const { User } = require('../models')
const passwordHash = require('password-hash')
const { response } = require('../helper/response.formatter')
const { Op } = require('sequelize')

module.exports = {
    // ambil daftar pengguna dengan pagination dan filter
    getUsers: async (req, res) => {
        try {
            //page:ambil data di halaman ke berapa,limit : munculin data berapa
            const page = Number(req.query.page) || 1
            const limit = Number(req.query.limit) || 10
            //offset: menentukan data yang dimunculkan mulai dari berapa
            const offset = (page - 1) * limit

            const filter = {}

            if (req.query.role) {
                filter.role = req.query.role
            }

            if (req.query.search) {
                filter[Op.or] = [
                    { name: { [Op.like]: `%${req.query.search}%` } },
                    { email: { [Op.like]: `%${req.query.search}%` } }
                ]
            }

            const { count, rows } = await User.findAndCountAll({
                where: filter,
                attributes: { exclude: ['password'] },
                order: [['id', 'DESC']],
                limit,
                offset
            })

            const formatPagination = {
                total: count,
                page: page,
                totalPages: Math.ceil(count / limit),
                users: rows
            }

            return res.status(200).json(response(200, "success", formatPagination))
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message))
        }
    },

    // detail satu user berdasarkan id
    getUserById: async (req, res) => {
        try {
            // req.params: ambil path dinamis
            const { id } = req.params
            const user = await User.findByPk(id, {
                attributes: { exclude: ['password'] }
            })

            // Jika data yang dicari tidak ada di database
            if (!user) {
                return res.status(404).json(response(404, "data not found"))
            }

            return res.status(200).json(response(200, "success", user))
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message))
        }
    },

    // tambah user baru
    createUser: async (req, res) => {
        try {
            // ambil inputan (payload) : req.body
            const { name, email, password, role, phone_number, address } = req.body

            // Validasi
            const schema = {
                name: { type: "string", min: 3 },
                email: { type: "string" },
                password: { type: "string", min: 6 },
                role: { type: "string", enum: ['customer', 'admin', 'mechanic'] },
                phone_number: { type: "string", optional: true },
                address: { type: "string", optional: true }
            }

            // Menyiapkan data yang akan divalidasi
            const data = {
                name,
                email,
                password,
                role,
                phone_number,
                address
            }

            // cek validasi
            const validate = v.validate(data, schema)
            if (validate.length > 0) {
                return res.status(400).json(response(400, "validasi gagal", validate))
            }

            //cek apakah email tsb ada di table user
            const existing = await User.findOne({ where: { email: email } })
            if (existing) {
                return res.status(400).json(response(400, "Validate Error", "Email already registered. Try another one!"))
            }

            const hashedPassword = passwordHash.generate(password)

            // Proses menyimpan data melalui ORM sequelize
            const user = await User.create({
                name: data.name,
                email: data.email,
                password: hashedPassword,
                role: data.role,
                phone_number: data.phone_number,
                address: data.address
            })

            const userJson = user.toJSON()
            delete userJson.password

            return res.status(201).json(response(201, "Created", userJson))
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message))
        }
    },

    // update data user
    updateUser: async (req, res) => {
        try {
            // req.params: ambil path dinamis
            const { id } = req.params
            // ambil inputan (payload) : req.body
            const { name, email, password, role, phone_number, address } = req.body

            // findByPk: mencari berdasarkan primary key (id)
            const user = await User.findByPk(id)
            // Jika data yang dicari tidak ada di database
            if (!user) {
                return res.status(404).json(response(404, "data not found"))
            }

            // Validasi
            const schema = {
                name: { type: "string", min: 3, optional: true },
                email: { type: "string", optional: true },
                password: { type: "string", min: 6, optional: true },
                role: { type: "string", enum: ['customer', 'admin', 'mechanic'], optional: true },
                phone_number: { type: "string", optional: true },
                address: { type: "string", optional: true }
            }

            // Menyiapkan data yang akan divalidasi
            const data = {
                name,
                email,
                password,
                role,
                phone_number,
                address
            }

            // cek validasi
            const validate = v.validate(data, schema)
            if (validate.length > 0) {
                return res.status(400).json(response(400, "validasi gagal", validate))
            }

            if (email && email !== user.email) {
            //cek apakah email tsb ada di table user
                const existing = await User.findOne({ where: { email: email } })
                if (existing) {
                    return res.status(400).json(response(400, "Validate Error", "Email already registered by another account."))
                }
                user.email = email
            }

            if (name) user.name = name
            if (role) user.role = role
            if (phone_number !== undefined) user.phone_number = phone_number
            if (address !== undefined) user.address = address
            if (password) {
                user.password = passwordHash.generate(password)
            }

            await user.save()

            const userJson = user.toJSON()
            delete userJson.password

            return res.status(200).json(response(200, "success", userJson))
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message))
        }
    },

    // hapus user
    deleteUser: async (req, res) => {
        try {
            // req.params: ambil path dinamis
            const { id } = req.params

            if (Number(id) === req.user.id) {
                return res.status(400).json(response(400, "Validate Error", "You cannot delete your own account."))
            }

            // findByPk: mencari berdasarkan primary key (id)
            const user = await User.findByPk(id)
            // Jika data yang dicari tidak ada di database
            if (!user) {
                return res.status(404).json(response(404, "data not found"))
            }

            await user.destroy()

            return res.status(200).json(response(200, "deleted"))
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message))
        }
    }
}
