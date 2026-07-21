const Validator = require("fastest-validator")
const v = new Validator()
const { Booking, BookingService, Schedule, Motorcycle, Service, User, ServiceRecord, Review, sequelize } = require('../models')
const { response } = require('../helper/response.formatter')
const { sendBookingNotification } = require('../helper/notification.helper')
const { Op } = require('sequelize')

module.exports = {
    // helper untuk load detail data booking
    _getBookingDetails: async (id, userId, role) => {
        const booking = await Booking.findByPk(id, {
            include: [
                {
                    model: User,
                    as: 'user',
                    attributes: ['id', 'name', 'email']
                },
                {
                    model: Motorcycle,
                    as: 'motorcycle',
                    attributes: ['id', 'name', 'brand', 'plateNumber', 'cc', 'year', 'imageUrl']
                },
                {
                    model: Schedule,
                    as: 'schedule',
                    attributes: ['id', 'date', 'time', 'quota', 'status']
                },
                {
                    model: Service,
                    as: 'services',
                    through: { attributes: [] }
                },
                {
                    model: ServiceRecord,
                    as: 'serviceRecord'
                },
                {
                    model: Review,
                    as: 'review'
                }
            ]
        })

            // Jika data yang dicari tidak ada di database
        if (!booking) {
            throw new Error('Data reservasi booking tidak ditemukan.')
        }

        // cek hak akses
        if (role !== 'admin' && role !== 'mechanic' && booking.userId !== userId) {
            throw new Error('Akses dibatasi. Anda tidak berhak melihat data booking ini.')
        }

        return booking
    },

    // buat booking baru
    createBooking: async (req, res) => {
        try {
            // ambil inputan (payload) : req.body
            const { motorcycleId, scheduleId, serviceIds, notes } = req.body

            // Validasi
            const schema = {
                motorcycleId: { type: "number", positive: true, integer: true },
                scheduleId: { type: "number", positive: true, integer: true },
                serviceIds: { type: "array", items: "number", min: 1 },
                notes: { type: "string", optional: true }
            }

            // Menyiapkan data yang akan divalidasi
            const data = {
                motorcycleId: Number(motorcycleId),
                scheduleId: Number(scheduleId),
                serviceIds: Array.isArray(serviceIds) ? serviceIds.map(Number) : [],
                notes
            }

            // cek validasi
            const validate = v.validate(data, schema)
            if (validate.length > 0) {
                return res.status(400).json(response(400, "validasi gagal", validate))
            }

            // cek pemilik motor
            const motorcycle = await Motorcycle.findByPk(data.motorcycleId)
            // Jika data yang dicari tidak ada di database
            if (!motorcycle) {
                return res.status(404).json(response(404, "data not found"))
            }
            if (motorcycle.userId !== req.user.id) {
                return res.status(403).json(response(403, "forbidden", "Akses dibatasi."))
            }

            // cek slot jadwal
            const schedule = await Schedule.findByPk(data.scheduleId)
            // Jika data yang dicari tidak ada di database
            if (!schedule) {
                return res.status(404).json(response(404, "data not found"))
            }
            if (schedule.status !== 'available' || schedule.quota <= 0) {
                return res.status(400).json(response(400, "Validate Error", "Slot schedule is not available."))
            }

            // cek double booking
            const doubleBooking = await Booking.findOne({
                where: {
                    userId: req.user.id,
                    scheduleId: data.scheduleId,
                    status: { [Op.ne]: 'cancelled' }
                }
            })
            if (doubleBooking) {
                return res.status(400).json(response(400, "Validate Error", "You already booked this slot."))
            }

            // jalankan transaksi database
            const t = await sequelize.transaction()
            try {
            // Proses menyimpan data melalui ORM sequelize
                const booking = await Booking.create({
                    userId: req.user.id,
                    motorcycleId: data.motorcycleId,
                    scheduleId: data.scheduleId,
                    status: 'pending',
                    notes: data.notes
                }, { transaction: t })

                const bookingServices = data.serviceIds.map(serviceId => ({
                    bookingId: booking.id,
                    serviceId
                }))
                await BookingService.bulkCreate(bookingServices, { transaction: t })

                const newQuota = schedule.quota - 1
                await schedule.update({
                    quota: newQuota,
                    status: newQuota <= 0 ? 'full' : 'available'
                }, { transaction: t })

                await t.commit()

                const result = await module.exports._getBookingDetails(booking.id, req.user.id, req.user.role)
                // Trigger notifikasi WhatsApp & Email secara asinkron
                sendBookingNotification(result, 'pending').catch(err => console.error(err))
                return res.status(201).json(response(201, "Created", result))
            } catch (transactionError) {
                await t.rollback()
                throw transactionError
            }
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message))
        }
    },

    // ambil daftar booking
    getBookings: async (req, res) => {
        try {
            //page:ambil data di halaman ke berapa,limit : munculin data berapa
            const page = Number(req.query.page) || 1
            const limit = Number(req.query.limit) || 10
            //offset: menentukan data yang dimunculkan mulai dari berapa
            const offset = (page - 1) * limit

            const filter = {}

            if (req.user.role !== 'admin' && req.user.role !== 'mechanic') {
                filter.userId = req.user.id
            }

            if (req.query.status) {
                filter.status = req.query.status
            }

            const includeFilters = [
                {
                    model: User,
                    as: 'user',
                    attributes: ['id', 'name', 'email']
                },
                {
                    model: Motorcycle,
                    as: 'motorcycle',
                    attributes: ['id', 'name', 'brand', 'plateNumber', 'cc', 'year', 'imageUrl']
                },
                {
                    model: Schedule,
                    as: 'schedule',
                    attributes: ['id', 'date', 'time', 'quota', 'status']
                },
                {
                    model: Service,
                    as: 'services',
                    through: { attributes: [] }
                },
                {
                    model: ServiceRecord,
                    as: 'serviceRecord'
                },
                {
                    model: Review,
                    as: 'review'
                }
            ]

            if (req.query.search) {
                includeFilters[0].where = {
                    name: { [Op.like]: `%${req.query.search}%` }
                }
            }

            const { count, rows } = await Booking.findAndCountAll({
                where: filter,
                include: includeFilters,
                order: [['id', 'DESC']],
                limit,
                offset,
                distinct: true
            })

            const formatPagination = {
                total: count,
                page: page,
                totalPages: Math.ceil(count / limit),
                bookings: rows
            }

            return res.status(200).json(response(200, "success", formatPagination))
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message))
        }
    },

    // detail booking berdasarkan id
    getBookingById: async (req, res) => {
        try {
            // req.params: ambil path dinamis
            const { id } = req.params
            const result = await module.exports._getBookingDetails(Number(id), req.user.id, req.user.role)
            return res.status(200).json(response(200, "success", result))
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message))
        }
    },

    // update status booking
    updateBookingStatus: async (req, res) => {
        try {
            // req.params: ambil path dinamis
            const { id } = req.params
            // ambil inputan (payload) : req.body
            const { status, summary } = req.body

            // Validasi
            const schema = {
                status: { type: "string", enum: ['confirmed', 'on_process', 'finished', 'cancelled'] },
                summary: { type: "string", optional: true }
            }

            // Menyiapkan data yang akan divalidasi
            const data = {
                status,
                summary
            }

            // cek validasi
            const validate = v.validate(data, schema)
            if (validate.length > 0) {
                return res.status(400).json(response(400, "validasi gagal", validate))
            }

            const booking = await Booking.findByPk(id, {
                include: [
                    { model: Schedule, as: 'schedule' },
                    { model: Motorcycle, as: 'motorcycle' }
                ]
            })

            // Jika data yang dicari tidak ada di database
            if (!booking) {
                return res.status(404).json(response(404, "data not found"))
            }

            const oldStatus = booking.status
            const newStatus = data.status

            if (newStatus === 'cancelled') {
                if (req.user.role !== 'admin' && req.user.role !== 'mechanic' && booking.userId !== req.user.id) {
                    return res.status(403).json(response(403, "forbidden", "Akses dibatasi."))
                }
                if (oldStatus !== 'pending' && oldStatus !== 'confirmed') {
                    return res.status(400).json(response(400, "Validate Error", "Cannot cancel booking that is already processed or finished."))
                }
            } 
            else if (newStatus === 'confirmed') {
                if (req.user.role !== 'admin' && req.user.role !== 'mechanic') {
                    return res.status(403).json(response(403, "forbidden", "Akses dibatasi."))
                }
                if (oldStatus !== 'pending') {
                    return res.status(400).json(response(400, "Validate Error", "Only pending bookings can be confirmed."))
                }
            } 
            else if (newStatus === 'on_process') {
                if (req.user.role !== 'admin' && req.user.role !== 'mechanic') {
                    return res.status(403).json(response(403, "forbidden", "Akses dibatasi."))
                }
                if (oldStatus !== 'confirmed') {
                    return res.status(400).json(response(400, "Validate Error", "Only confirmed bookings can start service."))
                }
            } 
            else if (newStatus === 'finished') {
                if (req.user.role !== 'admin' && req.user.role !== 'mechanic') {
                    return res.status(403).json(response(403, "forbidden", "Akses dibatasi."))
                }
                if (oldStatus !== 'on_process') {
                    return res.status(400).json(response(400, "Validate Error", "Only bookings on process can finish."))
                }
                if (!summary) {
                    return res.status(400).json(response(400, "Validate Error", "Summary is required to finish."))
                }
            }

            await booking.update({ status: newStatus })

            if (newStatus === 'finished') {
                await ServiceRecord.create({
                    bookingId: booking.id,
                    motorcycleId: booking.motorcycleId,
                    summary: data.summary
                })
            } 
            else if (newStatus === 'cancelled') {
                const schedule = booking.schedule
                const newQuota = schedule.quota + 1
                await schedule.update({
                    quota: newQuota,
                    status: 'available'
                })
            }

            const result = await module.exports._getBookingDetails(booking.id, req.user.id, req.user.role)
            // Trigger notifikasi WhatsApp & Email secara asinkron
            sendBookingNotification(result, newStatus).catch(err => console.error(err))
            return res.status(200).json(response(200, "success", result))
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message))
        }
    },

    // edit catatan keluhan
    editBooking: async (req, res) => {
        try {
            // req.params: ambil path dinamis
            const { id } = req.params
            // ambil inputan (payload) : req.body
            const { notes } = req.body

            // findByPk: mencari berdasarkan primary key (id)
            const booking = await Booking.findByPk(id)
            // Jika data yang dicari tidak ada di database
            if (!booking) {
                return res.status(404).json(response(404, "data not found"))
            }

            if (req.user.role !== 'admin' && booking.userId !== req.user.id) {
                return res.status(403).json(response(403, "forbidden", "Akses dibatasi."))
            }

            await booking.update({
                notes: notes || booking.notes
            })

            const result = await module.exports._getBookingDetails(booking.id, req.user.id, req.user.role)
            return res.status(200).json(response(200, "success", result))
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message))
        }
    }
}
