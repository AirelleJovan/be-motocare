const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/booking.controller');
const { checkToken } = require('../middlewares/auth');

// Semua rute booking membutuhkan token login
router.use(checkToken);

router.post('/', bookingController.createBooking); // Membuat booking baru
router.get('/', bookingController.getBookings); // Mengambil daftar booking
router.get('/:id', bookingController.getBookingById); // Mengambil detail booking
router.put('/:id', bookingController.editBooking); // Mengedit catatan keluhan booking
router.put('/:id/status', bookingController.updateBookingStatus); // Memperbarui status booking (confirm, cancel, on_process, finished)

module.exports = router;
