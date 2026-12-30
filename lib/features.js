// Built-in, session-aware features. Every function receives the Session object.
const kv = require('./kv');
const config = require('../config');
const log = require('./logger').make('features');
const pick = (a) => a[Math.floor(Math.random() * a.length)];

function getSetting(s, key) {
  if (s?.settings && s.settings[key] !== undefined && s.settings[key] !== null) return s.settings[key];
  return config[key];
}

// ---------- status automation ----------
async function onStatus(s, mek) {
    const c = s.sock;
    const view = getSetting(s, "AUTO_VIEW_STATUS") === 'true' || getSetting(s, "AUTO_STATUS_SEEN") === 'true';
    const like = getSetting(s, "AUTO_LIKE_STATUS") === 'true' || getSetting(s, "AUTO_STATUS_REACT") === 'true';
    if (mek.key.fromMe) return;
    if (view) await c.readMessages([mek.key]).catch(() => {});
    if (like && mek.key.participant) {
        const emojis = Array.isArray(getSetting(s, "AUTO_LIKE_EMOJI")) && getSetting(s, "AUTO_LIKE_EMOJI").length ? getSetting(s, "AUTO_LIKE_EMOJI") : ['❤️'];
        await c.sendMessage('status@broadcast', { react: { text: pick(emojis), key: mek.key } },
            { statusJidList: [mek.key.participant, c.decodeJid(c.user.id)] }).catch(() => {});
    }
    if (getSetting(s, "AUTO_STATUS_REPLY") === 'true' && mek.key.participant) {
        await c.sendMessage(mek.key.participant, { text: getSetting(s, "AUTO_STATUS_MSG") }, { quoted: mek }).catch(() => {});
    }
}

// ---------- anti-call ----------
async function onCall(s, calls) {
    if (getSetting(s, "ANTI_CALL") !== 'true') return;
    for (const call of calls) {
        if (call.status !== 'offer') continue;
        try {
            await s.sock.rejectCall(call.id, call.from);
            await s.sock.sendMessage(call.from, { text: getSetting(s, "REJECT_MSG") });
        } catch (e) { log.warn(`[${s.number}] anti-call failed: ${e.message}`); }
    }
}

async function placeName(s, chat) {
    if (!chat.endsWith('@g.us')) return 'Inbox (private chat)';
    try { const md = await s.sock.groupMetadata(chat); return 'Group: ' + (md.subject || chat); }
    catch { return 'Group: ' + chat; }
}

// ---------- anti-delete ----------
async function onRevoke(s, mek) {
    if (getSetting(s, "ANTI_DELETE") !== 'true') return;
    const pm = mek.message?.protocolMessage;
    if (!pm || (pm.type !== 0 && pm.type !== 'REVOKE') || !pm.key) return;
    let original = s.cache.get({ remoteJid: pm.key.remoteJid || mek.key.remoteJid, id: pm.key.id });
    if (!original) for (const v of s.cache.map.values()) if (v.key?.id === pm.key.id) { original = v; break; }
    if (!original || original.key.fromMe) return;
    const chat = original.key.remoteJid;
    const who = original.key.participant || chat;
    const target = s.sock.decodeJid(s.sock.user.id); // inbox ya mwenye session daima
    const where = await placeName(s, chat);
    try {
        await s.sock.sendMessage(target, {
            text: `🚫 *ANTI-DELETE*\n👤 Aliyefuta: ${original.pushName || ''} @${who.split('@')[0]}\n📍 ${where}\n🕒 ${new Date().toLocaleString()}\n\n> *Powered by SILVER MD* 🇹🇿`,
            mentions: [who]
        });
        await s.sock.sendMessage(target, { forward: original }, { quoted: original });
    } catch (e) { log.warn(`[${s.number}] anti-delete failed: ${e.message}`); }
}


// ---------- anti view-once: tuma inbox ya mwenye session ----------
async function onViewOnce(s, mek) {
    if (getSetting(s, "ANTI_VIEW_ONCE") !== 'true') return;
    if (mek.key.fromMe) return;
    let inner = mek.message?.viewOnceMessage?.message
        || mek.message?.viewOnceMessageV2?.message
        || mek.message?.viewOnceMessageV2Extension?.message;
    if (!inner) { const d = mek.message?.imageMessage || mek.message?.videoMessage || mek.message?.audioMessage; if (d?.viewOnce) inner = mek.message; }
    const media = inner?.imageMessage || inner?.videoMessage || inner?.audioMessage;
    if (!media) return;
    const who = mek.key.participant || mek.key.remoteJid;
    const where = await placeName(s, mek.key.remoteJid);
    const type = inner.imageMessage ? 'image' : inner.videoMessage ? 'video' : 'audio';
    try {
        const { downloadContentFromMessage } = require('@whiskeysockets/baileys');
        const stream = await downloadContentFromMessage(media, type);
        let buf = Buffer.from([]);
        for await (const c of stream) buf = Buffer.concat([buf, c]);
        const target = s.sock.decodeJid(s.sock.user.id);
        const cap = `👁️ *ANTI VIEW-ONCE*\n👤 Aliyetuma: ${mek.pushName || ''} @${who.split('@')[0]}\n📍 ${where}\n🕒 ${new Date().toLocaleString()}` + (media.caption ? `\n💬 ${media.caption}` : '') + `\n\n> *Powered by SILVER MD* 🇹🇿`;
        await s.sock.sendMessage(target, { [type]: buf, caption: cap, mentions: [who] });
    } catch (e) { log.warn(`[${s.number}] anti-viewonce failed: ${e.message}`); }
}

// ---------- anti-spam (sliding window per sender) ----------
const WINDOW = 10_000, LIMIT = 6;
function allowCommand(s, sender) {
    const now = Date.now();
    const arr = (s.rate.get(sender) || []).filter(t => now - t < WINDOW);
    arr.push(now); s.rate.set(sender, arr);
    if (arr.length <= LIMIT) return 'ok';
    return arr.length === LIMIT + 1 ? 'warn' : 'drop';
}

// ---------- AFK ----------
async function afkCheck(s, mek, ctx) {
    const ns = `afk:${s.number}`;
    const mine = await kv.get(ns, ctx.sender);
    if (mine && !(ctx.isCmd && ctx.command === 'afk')) {
        await kv.del(ns, ctx.sender);
        const mins = Math.max(1, Math.round((Date.now() - mine.since) / 60000));
        await ctx.reply(`👋 Welcome back @${ctx.senderNumber}! You were AFK for ${mins} min.`, { mentions: [ctx.sender] });
    }
    if (!ctx.isGroup) return;
    const targets = new Set([...(mek.mentionedJid || []), ...(mek.quoted ? [mek.quoted.sender] : [])]);
    for (const jid of targets) {
        const a = await kv.get(ns, jid);
        if (a) {
            const mins = Math.max(1, Math.round((Date.now() - a.since) / 60000));
            await ctx.reply(`💤 @${jid.split('@')[0]} is AFK (${mins} min ago)${a.reason ? `: ${a.reason}` : ''}`, { mentions: [jid] });
        }
    }
}

// ---------- group activity (for leaderboard) ----------
const activity = new Map();   // `${number}` -> Map(group -> Map(jid -> n))
let dirty = new Set();
function track(s, chat, sender) {
    if (!chat.endsWith('@g.us')) return;
    let g = activity.get(s.number); if (!g) activity.set(s.number, g = new Map());
    let m = g.get(chat); if (!m) g.set(chat, m = new Map());
    m.set(sender, (m.get(sender) || 0) + 1);
    dirty.add(s.number);
}
async function topActive(number, chat, n = 10) {
    const saved = await kv.get(`activity:${number}`, chat, {});
    const live = activity.get(number)?.get(chat);
    const merged = { ...saved };
    if (live) for (const [j, c] of live) merged[j] = (merged[j] || 0) + c;
    return Object.entries(merged).sort((a, b) => b[1] - a[1]).slice(0, n);
}
async function flushActivity() {
    const batch = dirty; dirty = new Set();
    for (const number of batch) {
        const g = activity.get(number); if (!g) continue;
        for (const [chat, m] of g) {
            const saved = await kv.get(`activity:${number}`, chat, {});
            for (const [j, c] of m) saved[j] = (saved[j] || 0) + c;
            await kv.set(`activity:${number}`, chat, saved);
        }
        activity.delete(number);
    }
}
setInterval(() => flushActivity().catch(() => {}), 60_000).unref();

module.exports = { onStatus, onCall, onRevoke, onViewOnce, allowCommand, afkCheck, track, topActive, flushActivity };
