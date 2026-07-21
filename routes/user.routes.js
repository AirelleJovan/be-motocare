const express = require('express')
const router = express.Router()
const userController = require('../controllers/user.controller')
const { checkToken, authorize } = require('../middlewares/auth')
const upload = require('../middlewares/uploads')

// Rute manajemen user mewajibkan token login dan hanya diakses oleh Admin
router.use(checkToken)
router.use(authorize(['admin']))

router.get('/', userController.getUsers)
router.get('/:id', userController.getUserById)
router.post('/', upload.none(), userController.createUser)
router.put('/:id', upload.none(), userController.updateUser)
router.delete('/:id', userController.deleteUser)

module.exports = router
