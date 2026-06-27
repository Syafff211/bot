const fs = require('fs');
const path = require('path');

module.exports = {
    name: 'logout',
    ownerOnly: true,
    execute: async (sock, msg, args, text) => {
        await sock.sendMessage(msg.key.remoteJid, { text: 'Logging out...' }, { quoted: msg });
        try {
            await sock.logout();
        } catch (e) {}
        
        fs.rmSync('./session', { recursive: true, force: true });
        process.exit(0);
    }
};