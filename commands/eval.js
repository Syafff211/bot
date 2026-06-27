const util = require('util');

module.exports = {
    name: 'eval',
    ownerOnly: true,
    execute: async (sock, msg, args, text) => {
        let code = text.replace(/^\.eval\s+/i, '').trim();
        if (code.startsWith('>')) code = code.slice(1).trim();
        
        try {
            let evaled = await eval(code);
            if (typeof evaled !== 'string') {
                evaled = util.inspect(evaled);
            }
            
            await sock.sendMessage(msg.key.remoteJid, { text: `${evaled}` }, { quoted: msg });
        } catch (err) {
            await sock.sendMessage(msg.key.remoteJid, { text: `${err}` }, { quoted: msg });
        }
    }
};