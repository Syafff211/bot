module.exports = {
    name: 'restart',
    ownerOnly: true,
    execute: async (sock, msg, args, text) => {
        await sock.sendMessage(msg.key.remoteJid, { text: 'Restarting bot...' }, { quoted: msg });
        setTimeout(() => {
            process.exit(0); // PM2 will auto-restart
        }, 1000);
    }
};