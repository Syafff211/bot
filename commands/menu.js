const os = require('os');

module.exports = {
    name: 'menu',
    ownerOnly: true,
    execute: async (sock, msg, args, text) => {
        const uptime = formatUptime(process.uptime());
        const menuText = `╭── SYFX BOT\n\n` +
                         `• .menu\n` +
                         `• .ping\n` +
                         `• .runtime\n` +
                         `• .restart\n` +
                         `• .logout\n` +
                         `• .eval\n\n` +
                         `Runtime : ${uptime}\n` +
                         `Status  : Online\n\n` +
                         `╰──────────────`;
        
        await sock.sendMessage(msg.key.remoteJid, { text: menuText }, { quoted: msg });
    }
};

function formatUptime(seconds) {
    const d = Math.floor(seconds / (3600 * 24));
    const h = Math.floor((seconds % (3600 * 24)) / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return `${d}d ${h}h ${m}m`;
}