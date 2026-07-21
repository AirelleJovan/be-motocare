const express = require('express')
const router = express.Router()
const reviewController = require('../controllers/review.controller')
const { checkToken } = require('../middlewares/auth')

// Ambil daftar ulasan & statistik rating
router.get('/', reviewController.getReviews)

// Kirim ulasan baru (Wajib Login)
router.post('/', checkToken, reviewController.createReview)

module.exports = router
