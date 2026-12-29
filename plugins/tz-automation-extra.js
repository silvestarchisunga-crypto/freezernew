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
const onOff = (v) => ['on','1','true','yes','enable'].includes(String(v || '').toLowerCase());

async function toggleSetting(pattern, key, label, { conn, m, reply }) {
  if (!isOwnerOfSession(m, conn)) return reply('❌ Owner wa session hii pekee.');
  const num = sessionNumber(conn);
  if (!num) return reply('❌ Session number haijapatikana.');
  const arg = (m.body || '').trim().split(/\s+/)[1];
  if (!arg) {
    const cur = await settings.load(num);
    return reply('Usage: .' + pattern + ' on/off\nCurrent ' + label + ': ' + (cur[key] || 'off'));
  }
  const state = onOff(arg);
  const cur = await settings.load(num);
  cur[key] = state ? 'true' : 'false';
  try { config[key] = cur[key]; } catch (e) {}
  await settings.save(num, cur);
  if (conn.session) conn.session.settings = cur;
  return reply('✅ ' + label + ': ' + (state ? 'ON' : 'OFF'));
}

cmd({ pattern: "autoview", desc: "Auto view status", category: "settings", filename: __filename },
  async (conn, m, mek, { from, reply }) => toggleSetting('autoview', 'AUTO_VIEW_STATUS', 'Auto View Status', { conn, m, reply }));

cmd({ pattern: "autolike", desc: "Auto like status", category: "settings", filename: __filename },
  async (conn, m, mek, { from, reply }) => toggleSetting('autolike', 'AUTO_LIKE_STATUS', 'Auto Like Status', { conn, m, reply }));

cmd({ pattern: "autoread", desc: "Auto read messages", category: "settings", filename: __filename },
  async (conn, m, mek, { from, reply }) => toggleSetting('autoread', 'READ_MESSAGE', 'Auto Read', { conn, m, reply }));

cmd({ pattern: "autotyping", desc: "Auto typing", category: "settings", filename: __filename },
  async (conn, m, mek, { from, reply }) => toggleSetting('autotyping', 'AUTO_TYPING', 'Auto Typing', { conn, m, reply }));

cmd({ pattern: "autorecording", desc: "Auto recording", category: "settings", filename: __filename },
  async (conn, m, mek, { from, reply }) => toggleSetting('autorecording', 'AUTO_RECORDING', 'Auto Recording', { conn, m, reply }));

cmd({ pattern: "autoonline", alias: ["alwaysonline"], desc: "Always online", category: "settings", filename: __filename },
  async (conn, m, mek, { from, reply }) => toggleSetting('autoonline', 'ALWAYS_ONLINE', 'Always Online', { conn, m, reply }));

cmd({ pattern: "antiviewonce", desc: "Anti view once", category: "settings", filename: __filename },
  async (conn, m, mek, { from, reply }) => toggleSetting('antiviewonce', 'ANTI_VIEW_ONCE', 'Anti View Once', { conn, m, reply }));

cmd({ pattern: "antilink", desc: "Anti link", category: "settings", filename: __filename },
  async (conn, m, mek, { from, reply }) => toggleSetting('antilink', 'ANTI_LINK', 'Anti Link', { conn, m, reply }));

cmd({ pattern: "welcome", desc: "Welcome message", category: "settings", filename: __filename },
  async (conn, m, mek, { from, reply }) => toggleSetting('welcome', 'WELCOME_ENABLE', 'Welcome', { conn, m, reply }));

cmd({ pattern: "goodbye", desc: "Goodbye message", category: "settings", filename: __filename },
  async (conn, m, mek, { from, reply }) => toggleSetting('goodbye', 'GOODBYE_ENABLE', 'Goodbye', { conn, m, reply }));
