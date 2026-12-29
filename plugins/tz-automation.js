const config = require('../config');
const { cmd } = require('../command');

const getArgs = (m) => (m.body || '').trim().split(/\s+/).slice(1);
const isOwner = (m, conn) => {
  const botNum = (conn?.user?.id || "").replace(/[^0-9]/g, "");
  const sender = (m.sender || "").replace(/[^0-9]/g, "");
  if (botNum && sender.endsWith(botNum)) return true;
  const platformOwners = (process.env.PLATFORM_OWNERS || "").split(",").map(x => x.trim()).filter(Boolean);
  return platformOwners.some(n => sender.endsWith(n.replace(/[^0-9]/g, "")));
};
const onOff = (v) => ['on','1','true','yes','enable'].includes(String(v || '').toLowerCase());

function toggleCmd(pattern, key, label, alias = []) {
  cmd({ pattern, alias, desc: `Toggle ${label}`, category: "automation", filename: __filename },
  async (conn, m, mek, { from, reply }) => {
    if (!isOwner(m, conn)) return reply("❌ Owner only command.");
    const arg = getArgs(m)[0];
    if (!arg) return reply(`Usage: .${pattern} on/off\nCurrent ${label}: *${String(config[key])}*`);
    const state = onOff(arg);
    try { config[key] = state ? 'true' : 'false'; } catch (e) {}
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
toggleCmd("antilink", "ANTI_LINK", "Anti Link");
toggleCmd("antispam", "ANTI_SPAM", "Anti Spam");
toggleCmd("welcome", "WELCOME_ENABLE", "Group Welcome");
toggleCmd("goodbye", "GOODBYE_ENABLE", "Group Goodbye");

// MODE / public-self
cmd({ pattern: "public", desc: "Set bot public", category: "owner", filename: __filename },
async (conn, m, mek, { from, reply }) => {
  if (!isOwner(m, conn)) return reply("❌ Owner only.");
  try { config.MODE = "public"; } catch (e) {}
  return reply("✅ Mode: *PUBLIC*");
});

cmd({ pattern: "self", desc: "Set bot self", category: "owner", filename: __filename },
async (conn, m, mek, { from, reply }) => {
  if (!isOwner(m, conn)) return reply("❌ Owner only.");
  try { config.MODE = "private"; } catch (e) {}
  return reply("✅ Mode: *SELF/PRIVATE*");
});

// Pair info & list
cmd({ pattern: "pair", desc: "Get pairing link", category: "owner", filename: __filename },
async (conn, m, mek, { from, reply }) => {
  const url = process.env.APP_URL || "http://localhost:8000";
  return reply(`🔗 *SILVER MD Pairing Portal*\n${url}\n\nWeka namba yako bila + kupata 8-digit code.`);
});

cmd({ pattern: "listpair", desc: "List sessions", category: "owner", filename: __filename },
async (conn, m, mek, { from, reply }) => {
  const fs = require('fs');
  let list = [];
  try {
    if (fs.existsSync('./sessions')) list = fs.readdirSync('./sessions');
  } catch {}
  return reply(list.length ? `📋 Sessions (${list.length}):\n${list.join('\n')}` : "Hakuna sessions za local.");
});

cmd({ pattern: "restart", desc: "Restart bot", category: "owner", filename: __filename },
async (conn, m, mek, { from, reply }) => {
  if (!isOwner(m, conn)) return reply("❌ Owner only.");
  await reply("♻️ Inarestart bot...");
  setTimeout(() => process.exit(0), 1500);
});
