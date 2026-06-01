const multer = require("multer")
//path L agar bisa menakses folder file project
const path = require("path")

//proses upload multer disimpan di middleware karena:
//middleware: penghubung/tengah proses (route - middleware - controller)
//sblm file di akses controller, pleh middleware diproses dl agar siap digunakan

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        // Set the destination folder for uploaded files
        cb(null, path.join(__dirname, "../uploads"))
    },
    filename: function (req, file, cb) {
        // Generate a unique filename to avoid naming conflicts
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9)
        const ext = path.extname(file.originalname);
        const name = file.fieldname + '-' + uniqueSuffix + ext;
        cb(null, name)
    },
})

module.exports = multer({ storage: storage })
