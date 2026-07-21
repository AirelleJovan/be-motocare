/**
 * Notification Helper for MotoCare
 * Handles sending WhatsApp & Email notifications for booking events.
 */

const statusMessages = {
    pending: {
        title: 'Booking Berhasil Dibuat',
        desc: 'Booking servis Anda telah berhasil dibuat dan sedang menunggu konfirmasi admin.'
    },
    confirmed: {
        title: 'Booking Dikonfirmasi',
        desc: 'Jadwal booking servis Anda telah dikonfirmasi oleh bengkel. Silakan datang sesuai dengan jadwal yang dipilih.'
    },
    on_process: {
        title: 'Servis Motor Sedang Dikerjakan',
        desc: 'Motor Anda saat ini sedang dalam pengerjaan oleh mekanik MotoCare.'
    },
    finished: {
        title: 'Servis Motor Selesai',
        desc: 'Servis motor Anda telah selesai! Silakan mengambil motor Anda di bengkel MotoCare.'
    },
    cancelled: {
        title: 'Booking Dibatalkan',
        desc: 'Jadwal booking servis Anda telah dibatalkan.'
    }
}

/**
 * Format notification text for WhatsApp
 */
function formatWAMessage(booking, status) {
    const info = statusMessages[status] || { title: 'Pembaruan Status Booking', desc: 'Status booking Anda telah diperbarui.' }
    const dateStr = booking.schedule?.date || 'N/A'
    const timeStr = booking.schedule?.time ? booking.schedule.time.slice(0, 5) : 'N/A'
    const motorName = booking.motorcycle ? `${booking.motorcycle.brand} ${booking.motorcycle.name} (${booking.motorcycle.plateNumber})` : 'N/A'
    const servicesList = booking.services ? booking.services.map(s => `- ${s.name}`).join('\n') : '-'

    return `*MOTO CARE - NOTIFIKASI SERVIS* 🏍️\n\n` +
        `*${info.title}*\n` +
        `${info.desc}\n\n` +
        `📋 *Detail Booking (#${booking.id})*:\n` +
        `• *Pemilik*: ${booking.user?.name || 'Pelanggan'}\n` +
        `• *Motor*: ${motorName}\n` +
        `• *Tanggal Servis*: ${dateStr}\n` +
        `• *Jam Slot*: ${timeStr} WIB\n` +
        `• *Status*: ${status.toUpperCase()}\n\n` +
        `🛠️ *Layanan*:\n${servicesList}\n\n` +
        `Terima kasih telah mempercayakan perawatan motor Anda pada MotoCare!`
}

/**
 * Main dispatcher for booking notifications
 */
async function sendBookingNotification(booking, status) {
    try {
        const user = booking.user
        const waMessage = formatWAMessage(booking, status)

        console.log(`\n================ [NOTIFIKASI MOTOCARE] ================`)
        console.log(`Target User: ${user?.name || 'Pelanggan'} (${user?.email || 'N/A'})`)
        console.log(`Status Event: ${status}`)
        console.log(`-----------------------------------------------------`)
        console.log(waMessage)
        console.log(`=======================================================\n`)

        // If FONNTE / WABLAS WA API Token is provided in .env, send real HTTP request
        if (process.env.FONNTE_TOKEN && user?.phone) {
            try {
                await fetch('https://api.fonnte.com/send', {
                    method: 'POST',
                    headers: {
                        'Authorization': process.env.FONNTE_TOKEN,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        target: user.phone,
                        message: waMessage
                    })
                })
                console.log(`[Fonnte API] WhatsApp notification sent to ${user.phone}`)
            } catch (waErr) {
                console.error('[Fonnte API Error]', waErr.message)
            }
        }

        return true
    } catch (err) {
        console.error('[Notification Helper Error]', err)
        return false
    }
}

module.exports = {
    sendBookingNotification,
    formatWAMessage
}
