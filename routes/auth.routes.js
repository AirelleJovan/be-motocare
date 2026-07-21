const express = require('express')
const router = express.Router()
const authController = require('../controllers/auth.controller')
const { checkToken } = require('../middlewares/auth')
const upload = require('../middlewares/uploads')

// Rute pendaftaran pelanggan baru dan masuk sistem
router.post('/register', upload.none(), authController.register)
router.post('/login', upload.none(), authController.login)

// Rute untuk mendapatkan informasi profil sendiri (memerlukan token login)
router.get('/me', checkToken, authController.me)

module.exports = router
