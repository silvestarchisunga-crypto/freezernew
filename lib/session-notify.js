const sessionStore = require('./session-store');

async function createOrGetSessionId(number, days = 30) {
  const existing = await sessionStore.getSessionByNumber(number);
  if (existing && !sessionStore.isExpired(existing) && existing.status === 'active') {
    return existing;
  }
  return sessionStore.createSessionId(number, days);
}

function formatRemaining(expiresAt) {
  const ms = new Date(expiresAt).getTime() - Date.now();
  if (ms <= 0) return 'imeisha';
  const days = Math.floor(ms / (24 * 60 * 60 * 1000));
  const hours = Math.floor((ms % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
  const mins = Math.floor((ms % (60 * 60 * 1000)) / (60 * 1000));
  if (days > 0) return `siku ${days}, masaa ${hours}`;
  if (hours > 0) return `masaa ${hours}, dakika ${mins}`;
  return `dakika ${mins}`;
}

async function notifyConnected(s, sock) {
  try {
    const session = await createOrGetSessionId(s.number, 30);
    const mode = (s.settings && s.settings.MODE) || 'private';
    const prefix = (s.settings && s.settings.PREFIX) || '.';
    const remaining = formatRemaining(session.expiresAt);
    const text = `✅ *SILVER MD imeunganishwa*\n\n` +
      `📞 Namba: ${s.number}\n` +
      `⚙️ Mode: ${mode}\n` +
      `🔑 Prefix: ${prefix}\n` +
      `📅 Muda uliobaki: ${remaining}\n` +
      `🆔 Session ID: \`${session.sessionId}\`\n\n` +
      `Tuma \`${prefix}menu\` kuanza.\n\n` +
      `> Hifadhi Session ID hii. Inahitajika kwa \`deploy\` baadaye.`;
    const jid = sock.decodeJid(sock.user.id);
    await sock.sendMessage(jid, { text });
    return session;
  } catch (e) {
    return null;
  }
}

module.exports = { createOrGetSessionId, notifyConnected, formatRemaining };
