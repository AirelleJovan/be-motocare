const jwt = require('jsonwebtoken')
const { response } = require('../helper/response.formatter')
const { auth_secret } = require('../config/base.config')
const { User } = require('../models')

module.exports = {
    // next: parameter, untuk melanjutkan req. kalo udah dicek middlewarenya melanjutkan ke controller pake next
    checkToken: async (req, res, next) => {
        // token diambil dari header
        const authHeader = req.header("Authorization")
        if (!authHeader) {
            // 401: err untuk pengguna yang blm login (unauthorized)
            return res.status(401).json(response(401, 'unauthorized', "Please login and try again!"))
        }
        try {
            // pisahkan kata 'Bearer' jika frontend mengirimkannya dengan format Bearer Token
            let token = authHeader
            if (authHeader.startsWith('Bearer ')) {
                token = authHeader.split(' ')[1]
            }
            // cek token aktif atau ngga (blm expired)
            const check = jwt.verify(token, auth_secret)
            
            // cari data user dari database berdasarkan id di payload token
            const user = await User.findByPk(check.userId)
            // Jika data yang dicari tidak ada di database
            if (!user) {
                return res.status(401).json(response(401, 'unauthorized', "Please login and try again!"))
            }

            req.user = user
            next() // lanjutkan proses routing yang diminta
        } catch (error) {
            // jika terjadi error, ini hubungannya dengan token. jadi kasi 401 (suruh login lagi)
            return res.status(401).json(response(401, 'unauthorized', "Please login and try again!"))
        }
    },

    // middleware untuk membatasi akses berdasarkan role pengguna
    authorize: (allowedRoles = []) => {
        return (req, res, next) => {
            // Jika data yang dicari tidak ada di database
            if (!req.user) {
                return res.status(401).json(response(401, 'unauthorized', "Please login and try again!"))
            }
            // Jika data yang dicari tidak ada di database
            if (!allowedRoles.includes(req.user.role)) {
                return res.status(403).json(response(403, 'forbidden', "Akses dibatasi."))
            }
            next()
        }
    }
}
