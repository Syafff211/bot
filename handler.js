const config = require('./config');
const chalk = require('chalk');
const fs = require('fs');
const path = require('path');

const commands = {};
fs.readdirSync('./commands').forEach(file => {
    if (file.endsWith('.js')) {
        const cmd = require(`./commands/${file}`);
        commands[cmd.name] = cmd;
    }
});

module.exports = async (sock, m) => {
    try {
        const msg = m.messages[0];
        if (!msg.message) return;

        const messageType = Object.keys(msg.message)[0];
        const text = msg.message.conversation || msg.message.extendedTextMessage?.text || '';
        
        if (!text) return;

        const sender = msg.key.participant || msg.key.remoteJid;
        const isOwner = sender === `${config.owner}@s.whatsapp.net` || msg.key.fromMe;

        // Modern Console Log
        const time = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        const senderNum = sender.split('@')[0];
        
        let pushName = msg.pushName || "Unknown";
        console.log(chalk.gray(`\n[${time}]`));
        console.log(chalk.blue(`FROM : ${senderNum}`));
        console.log(chalk.blue(`NAME : ${pushName}`));
        console.log(chalk.blue(`CHAT : ${text}`));

        if (!text.startsWith(config.prefix)) return;

        const args = text.slice(config.prefix.length).trim().split(/\s+/);
        const commandName = args.shift().toLowerCase();

        if (commands[commandName]) {
            const command = commands[commandName];
            if (command.ownerOnly && !isOwner) {
                return; // Owner only bot, ignore if not owner
            }
            await command.execute(sock, msg, args, text);
        }
    } catch (err) {
        console.error(chalk.red('Error in handler:'), err);
    }
};