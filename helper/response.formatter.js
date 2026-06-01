const { response } = require("express");

module.exports = {
    //key object yg akan dipanggil pas export/require di file lain
    response: (status, message, data) => {
        const success = status >= 200 && status < 300;
        if (data) {
            //kalau responsenya ada data
            return {
                success: success,
                status: status,
                message: message,
                data: data,
            }
        } else {
            //kalau response ga ada data (misal error) hasil dipostmannya jangan kirim key data di jsonnya
            return {
                success: success,
                status: status,
                message: message,
            }
        }
    }
}
