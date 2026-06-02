const Validator = require("fastest-validator")
const v = new Validator()
const { Service } = require('../models')
const { response } = require('../helper/response.formatter')

module.exports = {
    // tambah layanan servis baru
    createService: async (req, res) => {
        try {
            // ambil inputan (payload) : req.body
            const { name, description } = req.body

            // Validasi
            const schema = {
                name: { type: "string", min: 3 },
                description: { type: "string", optional: true }
            }

            // Menyiapkan data yang akan divalidasi
            const data = {
                name,
                description
            }

            // cek validasi
            const validate = v.validate(data, schema)
            if (validate.length > 0) {
                return res.status(400).json(response(400, "validasi gagal", validate))
            }

            // Proses menyimpan data melalui ORM sequelize
            const service = await Service.create({
                name: data.name,
                description: data.description
            })

            return res.status(201).json(response(201, "Created", service))
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message))
        }
    },

    // ambil daftar layanan
    getServices: async (req, res) => {
        try {
            const services = await Service.findAll({ order: [['name', 'ASC']] })
            return res.status(200).json(response(200, "success", services))
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message))
        }
    },

    // detail satu layanan berdasarkan id
    getServiceById: async (req, res) => {
        try {
            // req.params: ambil path dinamis
            const { id } = req.params
            // findByPk: mencari berdasarkan primary key (id)
            const service = await Service.findByPk(id)

            // Jika data yang dicari tidak ada di database
            if (!service) {
                return res.status(404).json(response(404, "data not found"))
            }

            return res.status(200).json(response(200, "success", service))
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message))
        }
    },

    // update layanan servis
    updateService: async (req, res) => {
        try {
            // req.params: ambil path dinamis
            const { id } = req.params
            // ambil inputan (payload) : req.body
            const { name, description } = req.body

            // findByPk: mencari berdasarkan primary key (id)
            const service = await Service.findByPk(id)
            // Jika data yang dicari tidak ada di database
            if (!service) {
                return res.status(404).json(response(404, "data not found"))
            }

            // Validasi
            const schema = {
                name: { type: "string", min: 3, optional: true },
                description: { type: "string", optional: true }
            }

            // Menyiapkan data yang akan divalidasi
            const data = {
                name,
                description
            }

            // cek validasi
            const validate = v.validate(data, schema)
            if (validate.length > 0) {
                return res.status(400).json(response(400, "validasi gagal", validate))
            }

            await service.update({
                name: data.name !== undefined ? data.name : service.name,
                description: data.description !== undefined ? data.description : service.description
            })

            return res.status(200).json(response(200, "success", service))
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message))
        }
    },

    // hapus layanan
    deleteService: async (req, res) => {
        try {
            // req.params: ambil path dinamis
            const { id } = req.params

            // findByPk: mencari berdasarkan primary key (id)
            const service = await Service.findByPk(id)
            // Jika data yang dicari tidak ada di database
            if (!service) {
                return res.status(404).json(response(404, "data not found"))
            }

            await service.destroy()

            return res.status(200).json(response(200, "deleted"))
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message))
        }
    }
}
