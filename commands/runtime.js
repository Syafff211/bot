const os = require('os');
const v8 = require('v8');
const performance = require('perf_hooks').performance;

module.exports = {
    name: 'runtime',
    ownerOnly: true,
    execute: async (sock, msg, args, text) => {
        const uptime = formatUptime(process.uptime());
        const ramUsage = (process.memoryUsage().rss / 1024 / 1024).toFixed(2);
        const cpuUsage = process.cpuUsage();
        const cpuPercent = ((cpuUsage.user + cpuUsage.system) / 1000000).toFixed(2);
        
        const runtimeText = `*Runtime*   : ${uptime}\n` +
                            `*Ping*      : --ms\n` +
                            `*RAM Usage* : ${ramUsage} MB\n` +
                            `*CPU Usage* : ${cpuPercent}s\n` +
                            `*NodeJS*    : ${process.version}\n` +
                            `*Platform*  : ${os.platform()}\n` +
                            `*Uptime*    : ${os.uptime()}`;
                            
        await sock.sendMessage(msg.key.remoteJid, { text: runtimeText }, { quoted: msg });
    }
};

function formatUptime(seconds) {
    const d = Math.floor(seconds / (3600 * 24));
    const h = Math.floor((seconds % (3600 * 24)) / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    return `${d}d ${h}h ${m}m ${s}s`;
}