const { cmd } = require('../command');
const { downloadContentFromMessage } = require('@whiskeysockets/baileys');

cmd({ pattern: "vv", alias: ["viewonce", "reveal"], desc: "Reveal view-once to inbox", category: "tools", filename: __filename },
async (conn, mek, m, { from, sender, reply }) => {
  try {
    const ctx = mek.message?.extendedTextMessage?.contextInfo
      || mek.message?.imageMessage?.contextInfo
      || mek.message?.videoMessage?.contextInfo;
    const quoted = ctx?.quotedMessage;
    if (!quoted) return reply("❌ Reply view-once kisha .vv");
    const q = quoted.ephemeralMessage?.message || quoted;
    const vo = q.viewOnceMessageV2 || q.viewOnceMessageV2Extension || q.viewOnceMessage || null;
    const media = vo?.message?.imageMessage || vo?.message?.videoMessage
      || q.imageMessage || q.videoMessage;
    if (!media) return reply("❌ Hiyo si picha/video.");
    if (!media.viewOnce && !vo) return reply("❌ Hiyo si view-once.");
    const isImage = String(media.mimetype || '').startsWith('image');
    const stream = await downloadContentFromMessage(media, isImage ? 'image' : 'video');
    let buf = Buffer.from([]);
    for await (const c of stream) buf = Buffer.concat([buf, c]);
    const dest = conn.decodeJid(conn.user.id);
    const who = ctx?.participant || sender;
    const cap = `👁️ *VIEW-ONCE*\n👤 Aliyetuma: @${who.split('@')[0]}\n📍 ${from}`
      + (media.caption ? `\n💬 ${media.caption}` : '')
      + `\n\n> *Powered by SILVER MD* 🇹🇿`;
    await conn.sendMessage(dest, { [isImage ? 'image' : 'video']: buf, caption: cap, mentions: [who] });
    return reply('✅ View-once imetumwa inbox yako.');
  } catch (e) {
    console.error('VV ERR:', e.message);
    return reply('❌ Imeshindikana kufungua view-once.');
  }
});
