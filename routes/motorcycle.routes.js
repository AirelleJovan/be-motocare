const express = require('express');
const router = express.Router();
const motorcycleController = require('../controllers/motorcycle.controller');
const { checkToken } = require('../middlewares/auth');
const upload = require('../middlewares/uploads');

// Semua rute garasi motor membutuhkan token login
router.use(checkToken);

router.get('/', motorcycleController.getMotorcycles);
router.get('/:id', motorcycleController.getMotorcycleById);
router.post('/', upload.single('image'), motorcycleController.createMotorcycle); // upload.single('image') memproses input file gambar
router.put('/:id', upload.single('image'), motorcycleController.updateMotorcycle);
router.delete('/:id', motorcycleController.deleteMotorcycle);

module.exports = router;
