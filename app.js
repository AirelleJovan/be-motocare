const express = require('express');
const cors = require('cors');
const path = require('path');
const methodOverride = require('method-override');
const swaggerUi = require('swagger-ui-express');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Import database dan rute modul
const db = require('./models');
const authRoutes = require('./routes/auth.routes');
const motorcycleRoutes = require('./routes/motorcycle.routes');
const serviceRoutes = require('./routes/service.routes');
const scheduleRoutes = require('./routes/schedule.routes');
const bookingRoutes = require('./routes/booking.routes');
const userRoutes = require('./routes/user.routes');

const swaggerDocument = require('./config/swagger.json');

// cek koneksi model - migration - proyek sequelize
db.sequelize.authenticate()
  .then(() => console.log("Database (model) terkoneksi"))
  .catch((error) => console.error(error));

// Registrasi middleware global
app.use(cors()); // Mengaktifkan CORS agar frontend (port 5173) diizinkan mengakses API
app.use(express.json()); // Izinkan req.body bertipe JSON
app.use(express.urlencoded({ extended: true })); // Izinkan req.body bertipe urlencoded
app.use(methodOverride('_method')); // Mengaktifkan manipulasi metode HTTP PUT/DELETE di HTML form jika diperlukan

// Menyediakan akses publik statis ke folder uploads gambar motor
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Swagger API Documentation (Tampilan dokumentasi interaktif endpoint)
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Registrasi rute API
app.use('/api/auth', authRoutes);
app.use('/api/motorcycles', motorcycleRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/schedules', scheduleRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/users', userRoutes);

// Rute beranda sambutan API
app.get('/', (req, res) => {
  res.json({
    status: 200,
    message: 'Welcome to MotoCare API. Dokumentasi tersedia di /api-docs'
  });
});

// (404 Not Found)
app.use((req, res) => {
  res.status(404).json({
    status: 404,
    message: `Halaman API tidak ditemukan - ${req.originalUrl}`
  });
});

// Penyalaan server web backend MotoCare
app.listen(PORT, () => {
  console.log(`Server MotoCare berjalan di port ${PORT}`);
  console.log(`Dokumentasi API aktif di: http://localhost:${PORT}/api-docs`);
});

module.exports = app;
