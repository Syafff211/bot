const { default: makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion, makeCacheableSignalKeyStore } = require('@whiskeysockets/baileys');
const { Boom } = require('@hapi/boom');
const P = require('pino');
const chalk = require('chalk');
const fs = require('fs');
const path = require('path');
const readline = require('readline');
const config = require('./config');
const messageHandler = require('./handler');

// Global state
let sock;
let isRestarting = false;
const usePairingCode = !fs.existsSync('./session/creds.json');

// Console Input for Pairing Code
const question = (text) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    return new Promise((resolve) => rl.question(text, (ans) => { rl.close(); resolve(ans); }));
};

async function startBot() {
    const { state, saveCreds } = await useMultiFileAuthState('./session');
    const { version } = await fetchLatestBaileysVersion();
    
    const logger = P({ level: 'silent' }); // Silent pino for low RAM

    sock = makeWASocket({
        version,
        logger,
        printQRInTerminal: false,
        auth: {
            creds: state.creds,
            keys: makeCacheableSignalKeyStore(state.keys, logger),
        },
        markOnlineOnConnect: true, // Auto Online
        generateHighQualityLinkPreview: false,
        syncFullHistory: false,
        shouldIgnoreJid: (jid) => {
            if (!jid) return true;
            const isStatusBroadcast = jid === 'status@broadcast';
            return isStatusBroadcast;
        }
    });

    // Pairing Code Logic
    if (usePairingCode && !sock.authState.creds.registered) {
        const phoneNumber = await question(chalk.yellow('Masukkan nomor WhatsApp (contoh: 628xxx): '));
        const code = await sock.requestPairingCode(phoneNumber.trim());
        console.log(chalk.green(`\nKode Pairing Anda: ${code}\n`));
    }

    // Auto Save Session
    sock.ev.on('creds.update', saveCreds);

    // Connection Update
    sock.ev.on('connection.update', async (update) => {
        const { connection, lastDisconnect } = update;

        if (connection === 'connecting') {
            console.log(chalk.cyan('Connecting to WhatsApp...'));
        }

        if (connection === 'open') {
            console.log(chalk.green.bold('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'));
            console.log(chalk.green.bold('  SYFX BOT'));
            console.log(chalk.green.bold('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'));
            console.log(chalk.white(`✓ NodeJS      : ${process.version}`));
            console.log(chalk.white(`✓ Baileys     : Latest`));
            console.log(chalk.white(`✓ Platform    : ${process.platform}`));
            console.log(chalk.white(`✓ Session     : Connected`));
            console.log(chalk.white(`✓ Owner       : ${config.owner}`));
            console.log(chalk.green.bold('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'));
            console.log(chalk.yellow('Waiting for messages...'));
            console.log(chalk.green.bold('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n'));
        }

        if (connection === 'close') {
            const shouldReconnect = (new Boom(lastDisconnect?.error))?.output?.statusCode !== DisconnectReason.loggedOut;
            
            if (shouldReconnect && !isRestarting) {
                console.log(chalk.red('Connection closed, reconnecting...'));
                startBot();
            } else if (lastDisconnect?.error?.output?.statusCode === DisconnectReason.loggedOut) {
                console.log(chalk.red('Logged out. Clearing session...'));
                fs.rmSync('./session', { recursive: true, force: true });
                process.exit(0);
            }
        }
    });

    // Message Handler
    sock.ev.on('messages.upsert', async (m) => {
        await messageHandler(sock, m);
    });

    // Heartbeat Presence
    setInterval(async () => {
        if (sock?.user?.id) {
            try {
                await sock.sendPresenceUpdate('available');
            } catch (err) {}
        }
    }, 30000); // 30 seconds
}

// Anti Crash
process.on('uncaughtException', (err) => {
    console.error(chalk.red('Uncaught Exception:'), err);
});

process.on('unhandledRejection', (err) => {
    console.error(chalk.red('Unhandled Rejection:'), err);
});

startBot();

// Export sock for handler access (optional, but useful for commands like logout)
module.exports = { getSocket: () => sock };