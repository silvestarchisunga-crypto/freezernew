const config = require('../config');
const { cmd } = require('../command');
const settings = require('../lib/settings');

const sessionNumber = (conn) => {
  const uid = String(conn?.user?.id || conn?.session?.number || conn?.number || "").split(":")[0];
  return uid.replace(/[^0-9]/g, "");
};

const isOwner = (m, conn) => {
  const sender = (m.sender || '').replace(/[^0-9]/g, '');
  const num = sessionNumber(conn);
  if (num && sender.endsWith(num)) return true;
  const platform = (process.env.PLATFORM_OWNERS || '').split(',').map(x => x.trim()).filter(Boolean);
  return platform.some(n => sender.endsWith(n.replace(/[^0-9]/g, '')));
};

const onOff = (v) => ['on','1','true','yes','enable'].includes(String(v || '').toLowerCase());

function toggleCmd(pattern, key, label, alias = []) {
  cmd({ pattern, alias, desc: `Toggle ${label}`, category: "automation", filename: __filename },
  async (conn, mek, m, { from, reply }) => {
    if (!isOwner(m, conn)) return reply("❌ Owner wa session hii pekee.");
    const num = sessionNumber(conn);
    if (!num) return reply("❌ Session number haijapatikana.");
    const arg = (m.body || '').trim().split(/\s+/)[1];
    const cur = await settings.load(num);

    if (!arg) {
      return reply(`Usage: .${pattern} on/off\nCurrent ${label}: *${cur[key] || 'off'}*`);
    }

    const state = onOff(arg);
    cur[key] = state ? 'true' : 'false';
    await settings.save(num, cur);
    if (conn.session) conn.session.settings = cur;

    return reply(`✅ ${label}: *${state ? 'ON' : 'OFF'}*`);
  });
}

toggleCmd("autoview", "AUTO_VIEW_STATUS", "Auto View Status");
toggleCmd("autolike", "AUTO_LIKE_STATUS", "Auto Like Status");
toggleCmd("autoread", "READ_MESSAGE", "Auto Read Message");
toggleCmd("autotyping", "AUTO_TYPING", "Auto Typing");
toggleCmd("autorecording", "AUTO_RECORDING", "Auto Recording");
toggleCmd("autoonline", "ALWAYS_ONLINE", "Auto Online", ["alwaysonline"]);
toggleCmd("autoreact", "AUTO_REACT", "Auto React");
toggleCmd("autostatusreply", "AUTO_STATUS_REPLY", "Auto Reply Status");
toggleCmd("antidelete", "ANTI_DELETE", "Anti Delete");
toggleCmd("anticall", "ANTI_CALL", "Anti Call");
cmd({ pattern: "antilink", desc: "Anti link: on (onyo 3 kisha kick) / kick / off", category: "automation", filename: __filename },
async (conn, mek, m, { reply, args }) => {
  if (!isOwner(m, conn)) return reply("❌ Owner wa session hii pekee.");
  const num = sessionNumber(conn);
  const cur = await settings.load(num);
  const arg = String(args?.[0] || '').toLowerCase();
  if (!arg) return reply(`Usage: .antilink on/kick/off\nCurrent: *${cur.ANTI_LINK === 'true' ? (cur.ANTI_LINK_MODE === 'kick' ? 'KICK' : 'ON (onyo 3)') : 'OFF'}*`);
  if (arg === 'off') { cur.ANTI_LINK = 'false'; }
  else if (arg === 'kick') { cur.ANTI_LINK = 'true'; cur.ANTI_LINK_MODE = 'kick'; }
  else if (onOff(arg)) { cur.ANTI_LINK = 'true'; cur.ANTI_LINK_MODE = 'warn'; }
  else return reply("Usage: .antilink on/kick/off");
  await settings.save(num, cur);
  if (conn.session) conn.session.settings = cur;
  return reply(`✅ Anti Link: *${cur.ANTI_LINK === 'true' ? (cur.ANTI_LINK_MODE === 'kick' ? 'KICK papo hapo' : 'ON, onyo 3 kisha kick') : 'OFF'}*`);
});
toggleCmd("antispam", "ANTI_SPAM", "Anti Spam");
toggleCmd("welcome", "WELCOME_ENABLE", "Group Welcome");
toggleCmd("goodbye", "GOODBYE_ENABLE", "Group Goodbye");

// MODE / public-self (session-level)
cmd({ pattern: "public", desc: "Set bot public", category: "owner", filename: __filename },
async (conn, mek, m, { from, reply }) => {
  if (!isOwner(m, conn)) return reply("❌ Owner wa session hii pekee.");
  const num = sessionNumber(conn);
  const cur = await settings.load(num);
  cur.MODE = 'public';
  await settings.save(num, cur);
  if (conn.session) conn.session.settings = cur;
  return reply("✅ Mode: *PUBLIC*");
});

cmd({ pattern: "self", alias: ["private"], desc: "Set bot self", category: "owner", filename: __filename },
async (conn, mek, m, { from, reply }) => {
  if (!isOwner(m, conn)) return reply("❌ Owner wa session hii pekee.");
  const num = sessionNumber(conn);
  const cur = await settings.load(num);
  cur.MODE = 'private';
  await settings.save(num, cur);
  if (conn.session) conn.session.settings = cur;
  return reply("✅ Mode: *SELF/PRIVATE*");
});

cmd({ pattern: "pair", desc: "Get pairing link", category: "owner", filename: __filename },
async (conn, mek, m, { from, reply }) => {
  const url = process.env.APP_URL || "http://localhost:8000";
  return reply(`🔗 *SILVER MD Pairing Portal*\n${url}\n\nWeka namba yako bila + kupata 8-digit code.`);
});

cmd({ pattern: "listpair", desc: "List active sessions", category: "owner", filename: __filename },
async (conn, mek, m, { from, reply }) => {
  try {
    const manager = require('../lib/session-manager');
    const summary = manager.summary ? manager.summary() : null;
    if (summary && Array.isArray(summary.sessions) && summary.sessions.length) {
      const lines = summary.sessions.map(s => `• ${s.number} (${s.status || 'unknown'})`).join('\n');
      return reply(`📋 *Active sessions (${summary.sessions.length}):*\n${lines}`);
    }
    if (summary && summary.count) {
      return reply(`📋 Sessions: ${summary.count}`);
    }
    const fs = require('fs');
    let list = [];
    try { if (fs.existsSync('./sessions')) list = fs.readdirSync('./sessions'); } catch {}
    return reply(list.length ? `📋 Sessions (${list.length}):\n${list.join('\n')}` : "Hakuna sessions zilizo hai.");
  } catch (e) {
    return reply("❌ Imeshindikana kupata sessions: " + e.message);
  }
});

cmd({ pattern: "restart", desc: "Restart bot", category: "owner", filename: __filename },
async (conn, mek, m, { from, reply }) => {
  if (!isOwner(m, conn)) return reply("❌ Owner wa session hii pekee.");
  await reply("♻️ Inarestart bot...");
  setTimeout(() => process.exit(0), 1500);
});
