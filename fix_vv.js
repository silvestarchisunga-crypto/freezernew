const fs = require("fs");
const p = "plugins/vv.js";

const content = `const { cmd } = require('../command');
const { downloadContentFromMessage } = require('@whiskeysockets/baileys');

cmd({
    pattern: "vv",
    alias: ["viewonce", "reveal"],
    desc: "Reveal view-once image or video",
    category: "tools",
    react: "👁️",
    filename: __filename
},
async (conn, mek, m, { from, sender, reply }) => {
    try {
        // Tafuta quoted message kwenye aina zote za Baileys v7
        const ctx = mek.message?.extendedTextMessage?.contextInfo
            || mek.message?.imageMessage?.contextInfo
            || mek.message?.videoMessage?.contextInfo
            || mek.message?.viewOnceMessageV2?.message?.imageMessage?.contextInfo
            || mek.message?.viewOnceMessageV2?.message?.videoMessage?.contextInfo;

        const quoted = ctx?.quotedMessage;
        if (!quoted) {
            return reply("❌ Reply to a *view-once image or video*.");
        }

        // Chomoa mediaMessage kutoka aina zote
        const viewOnceMsg = quoted.viewOnceMessageV2 || quoted.viewOnceMessage || null;
        const mediaMessage =
            viewOnceMsg?.message?.imageMessage ||
            viewOnceMsg?.message?.videoMessage ||
            quoted.imageMessage ||
            quoted.videoMessage;

        if (!mediaMessage) {
            return reply("❌ Unsupported message type.");
        }

        const isImage = !!mediaMessage.imageMessage || String(mediaMessage.mimetype || '').startsWith('image');
        const isVideo = !!mediaMessage.videoMessage || String(mediaMessage.mimetype || '').startsWith('video');

        // Angalia viewOnce flag
        if (!mediaMessage.viewOnce && !viewOnceMsg) {
            return reply("❌ This is not a view-once media.");
        }

        const reactionEmojis = ['🔥','⚡','🚀','💨','🎯','🎉','🌟','💥','👁️'];
        const reactEmoji = reactionEmojis[Math.floor(Math.random() * reactionEmojis.length)];

        await conn.sendMessage(from, {
            react: { text: reactEmoji, key: mek.key }
        });

        const stream = await downloadContentFromMessage(
            mediaMessage,
            isImage ? "image" : "video"
        );

        let buffer = Buffer.from([]);
        for await (const chunk of stream) {
            buffer = Buffer.concat([buffer, chunk]);
        }

        await conn.sendMessage(from, {
            [isImage ? "image" : "video"]: buffer,
            caption: mediaMessage.caption || '',
            contextInfo: {
                mentionedJid: [sender],
                forwardingScore: 999,
                isForwarded: true
            }
        }, { quoted: mek });

    } catch (err) {
        console.error("VV Command Error:", err);
        reply("❌ Failed to reveal view-once media.");
    }
});
`;

fs.writeFileSync(p, content);
console.log("VV_FIXED");
