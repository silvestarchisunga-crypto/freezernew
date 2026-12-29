const config = require('../config');
const { cmd } = require('../command');
const settings = require('../lib/settings');

const isOwner = (m, conn) => {
  const botNum = (conn?.user?.id || '').replace(/[^0-9]/g, '');
  const sender = (m.sender || '').replace(/[^0-9]/g, '');
  if (botNum && sender.endsWith(botNum)) return true;
  const platformOwners = (process.env.PLATFORM_OWNERS || '').split(',').map(x => x.trim()).filter(Boolean);
  return platformOwners.some(n => sender.endsWith(n.replace(/[^0-9]/g, '')));
};

cmd({ pattern: "mode", alias: ["setmode"], desc: "Set bot mode (public/private) for this session", category: "owner", filename: __filename },
async (conn, m, mek, { from, reply }) => {
  const arg = (m.body || '').trim().split(/\s+/)[1]?.toLowerCase();
  if (!arg || !['public','private','self','group','inbox'].includes(arg)) {
    const s = conn.session || conn;
    const number = s.number || s.user?.id?.split(':')[0] || '';
    const current = number ? await settings.load(number) : {};
    return reply(`Usage: .mode public|private|group|inbox\nCurrent: ${current.MODE || 'public'}`);
  }

  const mode = arg === 'self' ? 'private' : arg;
  const s = conn.session || conn;
  const number = s.number || s.user?.id?.split(':')[0] || '';
  if (!number) return reply('❌ Session number haijapatikana');

  const current = await settings.load(number);
  current.MODE = mode;
  await settings.save(number, current);

  if (s.settings) s.settings.MODE = mode;
  if (config) config.MODE = mode; // kwa backward compatibility

  return reply(`✅ Mode ya session hii imebadilishwa kuwa *${mode.toUpperCase()}*`);
});
