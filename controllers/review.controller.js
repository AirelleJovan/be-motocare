const Validator = require("fastest-validator")
const v = new Validator()
const { Review, Booking, User, Motorcycle, Service } = require('../models')
const { response } = require('../helper/response.formatter')

module.exports = {
    // Buat Ulasan Baru
    createReview: async (req, res) => {
        try {
            const { bookingId, rating, comment } = req.body

            // Schema validation
            const schema = {
                bookingId: { type: "number", positive: true, integer: true },
                rating: { type: "number", min: 1, max: 5, integer: true },
                comment: { type: "string", optional: true }
            }

            const data = {
                bookingId: Number(bookingId),
                rating: Number(rating),
                comment
            }

            const validate = v.validate(data, schema)
            if (validate.length > 0) {
                return res.status(400).json(response(400, "Validasi gagal", validate))
            }

            // Cek data booking
            const booking = await Booking.findByPk(data.bookingId)
            if (!booking) {
                return res.status(404).json(response(404, "Data booking tidak ditemukan"))
            }

            // Akses kontrol: Hanya pemilik booking yang berhak memberi rating
            if (req.user.role !== 'admin' && booking.userId !== req.user.id) {
                return res.status(403).json(response(403, "Akses dibatasi. Anda bukan pemilik booking ini."))
            }

            // Validasi status: Hanya booking yang sudah SELESAI yang bisa diulas
            if (booking.status !== 'finished') {
                return res.status(400).json(response(400, "Ulasan hanya dapat diberikan untuk servis yang telah selesai."))
            }

            // Cek apakah booking sudah pernah diulas
            const existingReview = await Review.findOne({ where: { bookingId: data.bookingId } })
            if (existingReview) {
                return res.status(400).json(response(400, "Anda sudah memberikan ulasan untuk booking ini."))
            }

            // Buat ulasan baru
            const review = await Review.create({
                bookingId: data.bookingId,
                userId: req.user.id,
                rating: data.rating,
                comment: data.comment
            })

            const fullReview = await Review.findByPk(review.id, {
                include: [
                    { model: User, as: 'user', attributes: ['id', 'name', 'email'] }
                ]
            })

            return res.status(201).json(response(201, "Ulasan berhasil dikirim", fullReview))
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message))
        }
    },

    // Ambil Semua Ulasan & Statistik Rating
    getReviews: async (req, res) => {
        try {
            const page = Number(req.query.page) || 1
            const limit = Number(req.query.limit) || 10
            const offset = (page - 1) * limit

            const { count, rows } = await Review.findAndCountAll({
                include: [
                    {
                        model: User,
                        as: 'user',
                        attributes: ['id', 'name', 'email']
                    },
                    {
                        model: Booking,
                        as: 'booking',
                        attributes: ['id', 'status', 'created_at'],
                        include: [
                            {
                                model: Motorcycle,
                                as: 'motorcycle',
                                attributes: ['id', 'name', 'brand', 'plateNumber']
                            },
                            {
                                model: Service,
                                as: 'services',
                                through: { attributes: [] },
                                attributes: ['id', 'name']
                            }
                        ]
                    }
                ],
                order: [['id', 'DESC']],
                limit,
                offset
            })

            // Hitung ringkasan statistik rating keseluruhan
            const allReviews = await Review.findAll({ attributes: ['rating'] })
            const total = allReviews.length
            let sumRating = 0
            const ratingCounts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }

            allReviews.forEach(r => {
                sumRating += r.rating
                if (ratingCounts[r.rating] !== undefined) {
                    ratingCounts[r.rating]++
                }
            })

            const averageRating = total > 0 ? Number((sumRating / total).toFixed(1)) : 0

            return res.status(200).json(response(200, "success", {
                totalReviews: total,
                averageRating,
                ratingCounts,
                reviews: rows,
                pagination: {
                    total: count,
                    page,
                    totalPages: Math.ceil(count / limit)
                }
            }))
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message))
        }
    }
}
