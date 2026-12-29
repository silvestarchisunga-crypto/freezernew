const config = require('../config');
const { cmd } = require('../command');
const settings = require('../lib/settings');

function sessionNumber(conn) {
  const s = conn?.session || conn;
  return (s?.number || conn?.user?.id?.split(':')[0] || '').replace(/[^0-9]/g, '');
}

function isOwnerOfSession(m, conn) {
  const sender = (m.sender || '').replace(/[^0-9]/g, '');
  const num = sessionNumber(conn);
  if (num && sender.endsWith(num)) return true;
  const platform = (process.env.PLATFORM_OWNERS || '').split(',').map(x => x.trim()).filter(Boolean);
  return platform.some(n => sender.endsWith(n.replace(/[^0-9]/g, '')));
}

cmd({ pattern: "mode", alias: ["setmode"], desc: "Set this session mode (public/private/group/inbox)", category: "settings", filename: __filename },
async (conn, m, mek, { from, reply }) => {
  if (!isOwnerOfSession(m, conn)) return reply("❌ Owner wa session hii pekee anaweza kubadilisha mode.");
  const arg = (m.body || '').trim().split(/\s+/)[1]?.toLowerCase();
  const num = sessionNumber(conn);
  if (!num) return reply("❌ Session number haijapatikana.");

  if (!arg || !['public','private','self','group','inbox'].includes(arg)) {
    const cur = await settings.load(num);
    return reply(`Usage: .mode public|private|group|inbox\nCurrent: ${cur.MODE || 'public'}`);
  }

  const mode = arg === 'self' ? 'private' : arg;
  const cur = await settings.load(num);
  cur.MODE = mode;
  await settings.save(num, cur);

  if (conn.session?.settings) conn.session.settings.MODE = mode;

  return reply(`✅ Mode ya session *${num}* imebadilishwa kuwa *${mode.toUpperCase()}*`);
});
