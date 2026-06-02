const Validator = require("fastest-validator")
const v = new Validator()
const { User } = require('../models')
const { response } = require('../helper/response.formatter')
const passwordHash = require('password-hash')
const { auth_secret } = require('../config/base.config')
const jwt = require('jsonwebtoken')

module.exports = {
    // tambah user baru
    register: async (req, res) => {
        try {
            // ambil inputan (payload) : req.body
            const { name, email, password, phone_number, address } = req.body

            // Validasi
            const schema = {
                name: { type: "string", min: 3 },
                email: { type: "string" },
                password: { type: "string", min: 6 },
                phone_number: { type: "string", min: 9 },
                address: { type: "string", min: 5 }
            }
            // Menyiapkan data yang akan divalidasi
            const data = {
                name: name,
                email: email,
                password: password,
                phone_number: phone_number,
                address: address
            }
            // cek validasi
            const validate = v.validate(data, schema)
            if (validate.length > 0) {
                return res.status(400).json(response(400, "Validate Error", validate))
            }

            // cek email sudah terdaftar atau belum
            //cek apakah email tsb ada di table user
            const existingUser = await User.findOne({ where: { email: email } })
            if (existingUser) {
                return res.status(400).json(response(400, "Validate Error", "Email already registered. Try another one!"))
            }

            // enkripsi password dengan password-hash
            const hashedPassword = passwordHash.generate(password)

            // simpan user baru
            // Proses menyimpan data melalui ORM sequelize
            const user = await User.create({
                name: data.name,
                email: data.email,
                password: hashedPassword,
                role: 'customer',
                phone_number: data.phone_number,
                address: data.address
            })

            const userJson = user.toJSON()
            delete userJson.password

            return res.status(201).json(response(201, "success", userJson))
        } catch (error) {
            return res.status(500).json(response(500, 'Server Error', error.message))
        }
    },

    // login user
    login: async (req, res) => {
        try {
            // ambil inputan (payload) : req.body
            const { email, password } = req.body

            // Validasi
            const schema = {
                email: { type: "string" },
                password: { type: "string" }
            }
            // Menyiapkan data yang akan divalidasi
            const data = {
                email: email,
                password: password
            }
            // cek validasi
            const validate = v.validate(data, schema)
            if (validate.length > 0) {
                return res.status(400).json(response(400, "Validate Error", validate))
            }

            // cek email ada di tabel user
            //cek apakah email tsb ada di table user
            const user = await User.findOne({ where: { email: email } })
            // Jika data yang dicari tidak ada di database
            if (!user) {
                return res.status(400).json(response(400, "Validate Error", "Email not found, Try again!"))
            }

            // mencocokkan password teks dengan password encrypt
            const checkPassword = passwordHash.verify(password, user.password)
            if (!checkPassword) {
                return res.status(400).json(response(400, 'Validate Error', "Password incorrect. Try Again!"))
            }

            // jika validasi berhasil, buat token jwt
            const token = jwt.sign({ userId: user.id, email: user.email, name: user.name, role: user.role }, auth_secret)
            if (!token) {
                return res.status(400).json(response(400, 'Validate Error', "Login Failed"))
            }

            const userJson = user.toJSON()
            delete userJson.password

            const formatData = {
                token: token,
                user: userJson
            }
            return res.status(200).json(response(200, "success", formatData))
        } catch (error) {
            return res.status(500).json(response(500, 'Server Error', error.message))
        }
    },

    // profil user login
    me: async (req, res) => {
        try {
            const userJson = req.user.toJSON()
            delete userJson.password

            return res.status(200).json(response(200, "success", userJson))
        } catch (error) {
            return res.status(500).json(response(500, 'Server Error', error.message))
        }
    }
}
