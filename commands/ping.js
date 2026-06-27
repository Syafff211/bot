const { performance } = require('perf_hooks');

module.exports = {
    name: 'ping',
    ownerOnly: true,
    execute: async (sock, msg, args, text) => {
        const start = performance.now();
        const sentMsg = await sock.sendMessage(msg.key.remoteJid, { text: 'Pinging...' }, { quoted: msg });
        const end = performance.now();
        const latency = Math.round(end - start);
        
        await sock.sendMessage(msg.key.remoteJid, { text: `Pong! ${latency} ms`, edit: sentMsg.key }, { quoted: msg });
    }
};