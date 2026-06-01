const Validator = require("fastest-validator");
const v = new Validator();
const { Schedule } = require('../models');
const { response } = require('../helper/response.formatter');

module.exports = {
    // tambah slot jadwal baru
    createSchedule: async (req, res) => {
        try {
            const { date, time, quota } = req.body;

            const schema = {
                date: { type: "string", pattern: /^\d{4}-\d{2}-\d{2}$/ },
                time: { type: "string", pattern: /^\d{2}:\d{2}(:\d{2})?$/ },
                quota: { type: "number", positive: true, integer: true, optional: true }
            }

            const data = {
                date,
                time,
                quota: quota ? Number(quota) : 5
            }

            const validate = v.validate(data, schema);
            if (validate.length > 0) {
                return res.status(400).json(response(400, "validasi gagal", validate));
            }

            const schedule = await Schedule.create({
                date: data.date,
                time: data.time,
                quota: data.quota,
                status: 'available'
            });

            return res.status(201).json(response(201, "Created", schedule));
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message));
        }
    },

    // ambil daftar slot jadwal
    getSchedules: async (req, res) => {
        try {
            const schedules = await Schedule.findAll({
                order: [['date', 'ASC'], ['time', 'ASC']]
            });
            return res.status(200).json(response(200, "success", schedules));
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message));
        }
    },

    // detail slot jadwal berdasarkan id
    getScheduleById: async (req, res) => {
        try {
            const { id } = req.params;
            const schedule = await Schedule.findByPk(id);

            if (!schedule) {
                return res.status(404).json(response(404, "data not found"));
            }

            return res.status(200).json(response(200, "success", schedule));
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message));
        }
    },

    // update slot jadwal
    updateSchedule: async (req, res) => {
        try {
            const { id } = req.params;
            const { date, time, quota, status } = req.body;

            const schedule = await Schedule.findByPk(id);
            if (!schedule) {
                return res.status(404).json(response(404, "data not found"));
            }

            const schema = {
                date: { type: "string", pattern: /^\d{4}-\d{2}-\d{2}$/, optional: true },
                time: { type: "string", pattern: /^\d{2}:\d{2}(:\d{2})?$/, optional: true },
                quota: { type: "number", positive: true, integer: true, optional: true },
                status: { type: "string", enum: ['available', 'full', 'unavailable'], optional: true }
            }

            const data = {
                date,
                time,
                quota: quota ? Number(quota) : undefined,
                status
            }

            const validate = v.validate(data, schema);
            if (validate.length > 0) {
                return res.status(400).json(response(400, "validasi gagal", validate));
            }

            await schedule.update({
                date: data.date !== undefined ? data.date : schedule.date,
                time: data.time !== undefined ? data.time : schedule.time,
                quota: data.quota !== undefined ? data.quota : schedule.quota,
                status: data.status !== undefined ? data.status : schedule.status
            });

            return res.status(200).json(response(200, "success", schedule));
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message));
        }
    },

    // hapus slot jadwal
    deleteSchedule: async (req, res) => {
        try {
            const { id } = req.params;

            const schedule = await Schedule.findByPk(id);
            if (!schedule) {
                return res.status(404).json(response(404, "data not found"));
            }

            await schedule.destroy();

            return res.status(200).json(response(200, "deleted"));
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message));
        }
    }
}
