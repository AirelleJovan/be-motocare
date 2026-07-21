const express = require('express')
const router = express.Router()
const scheduleController = require('../controllers/schedule.controller')
const { checkToken, authorize } = require('../middlewares/auth')
const upload = require('../middlewares/uploads')

// Semua rute jadwal membutuhkan token login
router.use(checkToken)

// Customer dapat melihat daftar jadwal, sedangkan pengelolaan slot (POST, PUT, DELETE) hanya untuk Admin/Super Admin
router.get('/', scheduleController.getSchedules)
router.get('/:id', scheduleController.getScheduleById)
router.post('/', authorize(['admin', 'super_admin']), upload.none(), scheduleController.createSchedule)
router.put('/:id', authorize(['admin', 'super_admin']), upload.none(), scheduleController.updateSchedule)
router.delete('/:id', authorize(['admin', 'super_admin']), scheduleController.deleteSchedule)

module.exports = router
