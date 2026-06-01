const Validator = require("fastest-validator");
const v = new Validator();
const { User } = require('../models');
const passwordHash = require('password-hash');
const { response } = require('../helper/response.formatter');
const { Op } = require('sequelize');

module.exports = {
    // ambil daftar pengguna dengan pagination dan filter
    getUsers: async (req, res) => {
        try {
            const page = Number(req.query.page) || 1;
            const limit = Number(req.query.limit) || 10;
            const offset = (page - 1) * limit;

            const filter = {};

            if (req.query.role) {
                filter.role = req.query.role;
            }

            if (req.query.search) {
                filter[Op.or] = [
                    { name: { [Op.like]: `%${req.query.search}%` } },
                    { email: { [Op.like]: `%${req.query.search}%` } }
                ];
            }

            const { count, rows } = await User.findAndCountAll({
                where: filter,
                attributes: { exclude: ['password'] },
                order: [['id', 'DESC']],
                limit,
                offset
            });

            const formatPagination = {
                total: count,
                page: page,
                totalPages: Math.ceil(count / limit),
                users: rows
            }

            return res.status(200).json(response(200, "success", formatPagination));
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message));
        }
    },

    // detail satu user berdasarkan id
    getUserById: async (req, res) => {
        try {
            const { id } = req.params;
            const user = await User.findByPk(id, {
                attributes: { exclude: ['password'] }
            });

            if (!user) {
                return res.status(404).json(response(404, "data not found"));
            }

            return res.status(200).json(response(200, "success", user));
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message));
        }
    },

    // tambah user baru
    createUser: async (req, res) => {
        try {
            const { name, email, password, role } = req.body;

            const schema = {
                name: { type: "string", min: 3 },
                email: { type: "string" },
                password: { type: "string", min: 6 },
                role: { type: "string", enum: ['customer', 'admin', 'mechanic'] }
            }

            const data = {
                name,
                email,
                password,
                role
            }

            const validate = v.validate(data, schema);
            if (validate.length > 0) {
                return res.status(400).json(response(400, "validasi gagal", validate));
            }

            const existing = await User.findOne({ where: { email: email } });
            if (existing) {
                return res.status(400).json(response(400, "Validate Error", "Email already registered. Try another one!"));
            }

            const hashedPassword = passwordHash.generate(password);

            const user = await User.create({
                name: data.name,
                email: data.email,
                password: hashedPassword,
                role: data.role
            });

            const userJson = user.toJSON();
            delete userJson.password;

            return res.status(201).json(response(201, "Created", userJson));
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message));
        }
    },

    // update data user
    updateUser: async (req, res) => {
        try {
            const { id } = req.params;
            const { name, email, password, role } = req.body;

            const user = await User.findByPk(id);
            if (!user) {
                return res.status(404).json(response(404, "data not found"));
            }

            const schema = {
                name: { type: "string", min: 3, optional: true },
                email: { type: "string", optional: true },
                password: { type: "string", min: 6, optional: true },
                role: { type: "string", enum: ['customer', 'admin', 'mechanic'], optional: true }
            }

            const data = {
                name,
                email,
                password,
                role
            }

            const validate = v.validate(data, schema);
            if (validate.length > 0) {
                return res.status(400).json(response(400, "validasi gagal", validate));
            }

            if (email && email !== user.email) {
                const existing = await User.findOne({ where: { email: email } });
                if (existing) {
                    return res.status(400).json(response(400, "Validate Error", "Email already registered by another account."));
                }
                user.email = email;
            }

            if (name) user.name = name;
            if (role) user.role = role;
            if (password) {
                user.password = passwordHash.generate(password);
            }

            await user.save();

            const userJson = user.toJSON();
            delete userJson.password;

            return res.status(200).json(response(200, "success", userJson));
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message));
        }
    },

    // hapus user
    deleteUser: async (req, res) => {
        try {
            const { id } = req.params;

            if (Number(id) === req.user.id) {
                return res.status(400).json(response(400, "Validate Error", "You cannot delete your own account."));
            }

            const user = await User.findByPk(id);
            if (!user) {
                return res.status(404).json(response(404, "data not found"));
            }

            await user.destroy();

            return res.status(200).json(response(200, "deleted"));
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message));
        }
    }
}
