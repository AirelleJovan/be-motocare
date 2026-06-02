const Validator = require("fastest-validator")
const v = new Validator()
const { Motorcycle } = require('../models')
const { response } = require('../helper/response.formatter')
const fs = require('fs')
const path = require('path')

module.exports = {
    // tambah motor baru ke garasi
    createMotorcycle: async (req, res) => {
        try {
            // ambil inputan (payload) : req.body
            const { name, brand, plateNumber, cc, year } = req.body

            // Validasi
            const schema = {
                name: { type: "string" },
                brand: { type: "string" },
                plateNumber: { type: "string" },
                cc: { type: "number", positive: true, integer: true },
                year: { type: "number", positive: true, integer: true }
            }

            // Menyiapkan data yang akan divalidasi
            const data = {
                name,
                brand,
                plateNumber,
                cc: Number(cc),
                year: Number(year)
            }

            // cek validasi
            const validate = v.validate(data, schema)
            if (validate.length > 0) {
                return res.status(400).json(response(400, "validasi gagal", validate))
            }

            // cek upload file foto motor
            if (!req.file) {
                return res.status(400).json(response(400, "Validate Error", "image not found"))
            }

            const imageUrl = `/uploads/${req.file.filename}`

            // Proses menyimpan data melalui ORM sequelize
            const motorcycle = await Motorcycle.create({
                userId: req.user.id,
                name: data.name,
                brand: data.brand,
                plateNumber: data.plateNumber,
                cc: data.cc,
                year: data.year,
                imageUrl: imageUrl
            })

            return res.status(201).json(response(201, "Created", motorcycle))
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message))
        }
    },

    // ambil daftar motor
    getMotorcycles: async (req, res) => {
        try {
            let motorcycles

            // jika admin/mekanik, ambil semua. customer ambil miliknya sendiri
            if (['admin', 'super_admin', 'mechanic'].includes(req.user.role)) {
                motorcycles = await Motorcycle.findAll({ order: [['id', 'DESC']] })
            } else {
                motorcycles = await Motorcycle.findAll({
                    where: { userId: req.user.id },
                    order: [['id', 'DESC']]
                })
            }

            return res.status(200).json(response(200, "success", motorcycles))
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message))
        }
    },

    // detail satu motor berdasarkan id
    getMotorcycleById: async (req, res) => {
        try {
            // req.params: ambil path dinamis
            const { id } = req.params
            // findByPk: mencari berdasarkan primary key (id)
            const motorcycle = await Motorcycle.findByPk(id)

            // Jika data yang dicari tidak ada di database
            if (!motorcycle) {
                return res.status(404).json(response(404, "data not found"))
            }

            // hanya pemilik atau admin/mekanik yang boleh melihat
            // Jika data yang dicari tidak ada di database
            if (!['admin', 'super_admin', 'mechanic'].includes(req.user.role) && motorcycle.userId !== req.user.id) {
                return res.status(403).json(response(403, "forbidden", "Akses dibatasi."))
            }

            return res.status(200).json(response(200, "success", motorcycle))
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message))
        }
    },

    // update spesifikasi motor
    updateMotorcycle: async (req, res) => {
        try {
            // req.params: ambil path dinamis
            const { id } = req.params
            // ambil inputan (payload) : req.body
            const { name, brand, plateNumber, cc, year } = req.body

            // findByPk: mencari berdasarkan primary key (id)
            const motorcycle = await Motorcycle.findByPk(id)
            // Jika data yang dicari tidak ada di database
            if (!motorcycle) {
                return res.status(404).json(response(404, "data not found"))
            }

            // cek izin akses
            // Jika data yang dicari tidak ada di database
            if (!['admin', 'super_admin', 'mechanic'].includes(req.user.role) && motorcycle.userId !== req.user.id) {
                return res.status(403).json(response(403, "forbidden", "Akses dibatasi."))
            }

            // Validasi
            const schema = {
                name: { type: "string", optional: true },
                brand: { type: "string", optional: true },
                plateNumber: { type: "string", optional: true },
                cc: { type: "number", positive: true, integer: true, optional: true },
                year: { type: "number", positive: true, integer: true, optional: true }
            }

            // Menyiapkan data yang akan divalidasi
            const data = {
                name,
                brand,
                plateNumber,
                cc: cc ? Number(cc) : undefined,
                year: year ? Number(year) : undefined
            }

            // cek validasi
            const validate = v.validate(data, schema)
            if (validate.length > 0) {
                return res.status(400).json(response(400, "validasi gagal", validate))
            }

            let imageUrl = motorcycle.imageUrl
            if (req.file) {
                // hapus gambar lama dari local disk jika ada
                if (motorcycle.imageUrl) {
                    const oldFilename = motorcycle.imageUrl.replace('/uploads/', '')
                    const oldFilePath = path.join(__dirname, '../uploads', oldFilename)
                    if (fs.existsSync(oldFilePath)) {
                        fs.unlinkSync(oldFilePath)
                    }
                }
                imageUrl = `/uploads/${req.file.filename}`
            }

            await motorcycle.update({
                name: data.name !== undefined ? data.name : motorcycle.name,
                brand: data.brand !== undefined ? data.brand : motorcycle.brand,
                plateNumber: data.plateNumber !== undefined ? data.plateNumber : motorcycle.plateNumber,
                cc: data.cc !== undefined ? data.cc : motorcycle.cc,
                year: data.year !== undefined ? data.year : motorcycle.year,
                imageUrl
            })

            return res.status(200).json(response(200, "success", motorcycle))
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message))
        }
    },

    // hapus data motor
    deleteMotorcycle: async (req, res) => {
        try {
            // req.params: ambil path dinamis
            const { id } = req.params

            // findByPk: mencari berdasarkan primary key (id)
            const motorcycle = await Motorcycle.findByPk(id)
            // Jika data yang dicari tidak ada di database
            if (!motorcycle) {
                return res.status(404).json(response(404, "data not found"))
            }

            // cek izin akses
            // Jika data yang dicari tidak ada di database
            if (!['admin', 'super_admin', 'mechanic'].includes(req.user.role) && motorcycle.userId !== req.user.id) {
                return res.status(403).json(response(403, "forbidden", "Akses dibatasi."))
            }

            // hapus file foto motor
            if (motorcycle.imageUrl) {
                const filename = motorcycle.imageUrl.replace('/uploads/', '')
                const filePath = path.join(__dirname, '../uploads', filename)
                if (fs.existsSync(filePath)) {
                    fs.unlinkSync(filePath)
                }
            }

            await motorcycle.destroy()

            return res.status(200).json(response(200, "deleted"))
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message))
        }
    }
}
