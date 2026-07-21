const express = require('express')
const router = express.Router()
const serviceController = require('../controllers/service.controller')
const { checkToken, authorize } = require('../middlewares/auth')
const upload = require('../middlewares/uploads')

// Semua rute paket servis membutuhkan token login
router.use(checkToken)

// Customer dapat melihat, tetapi modifikasi (POST, PUT, DELETE) dibatasi hanya untuk Admin/Super Admin
router.get('/', serviceController.getServices)
router.get('/:id', serviceController.getServiceById)
router.post('/', authorize(['admin', 'super_admin']), upload.none(), serviceController.createService)
router.put('/:id', authorize(['admin', 'super_admin']), upload.none(), serviceController.updateService)
router.delete('/:id', authorize(['admin', 'super_admin']), serviceController.deleteService)

module.exports = router
