const { cmd } = require('../command');

const getArgs = (m) => (m.body || '').trim().split(/\s+/).slice(1);

// TAG ALL
cmd({ pattern: "tagall", desc: "Tag all members", category: "group", filename: __filename },
async (conn, m, mek, { from, reply }) => {
  if (!m.isGroup) return reply("❌ Group only.");
  const meta = await conn.groupMetadata(from);
  const text = getArgs(m).join(" ") || "📢 Ujumbe wa wote";
  const mentions = meta.participants.map(p => p.id);
  const list = mentions.map(id => `@${id.split('@')[0]}`).join('\n');
  return conn.sendMessage(from, { text: `${text}\n\n${list}`, mentions }, { quoted: mek });
});

// HIDETAG
cmd({ pattern: "hidetag", desc: "Hidden tag all", category: "group", filename: __filename },
async (conn, m, mek, { from, reply }) => {
  if (!m.isGroup) return reply("❌ Group only.");
  const meta = await conn.groupMetadata(from);
  const text = getArgs(m).join(" ") || "📢";
  const mentions = meta.participants.map(p => p.id);
  return conn.sendMessage(from, { text, mentions }, { quoted: mek });
});

// KICK
cmd({ pattern: "kick", desc: "Remove member", category: "group", filename: __filename },
async (conn, m, mek, { from, reply }) => {
  if (!m.isGroup) return reply("❌ Group only.");
  const target = m.mentionedJid?.[0] || m.quoted?.sender;
  if (!target) return reply("Usage: .kick @mtu au reply ujumbe wake.");
  await conn.groupParticipantsUpdate(from, [target], "remove");
  return reply("✅ Ametolewa.");
});

// ADD
cmd({ pattern: "add", desc: "Add member", category: "group", filename: __filename },
async (conn, m, mek, { from, reply }) => {
  if (!m.isGroup) return reply("❌ Group only.");
  const num = getArgs(m)[0]?.replace(/[^0-9]/g, '');
  if (!num) return reply("Usage: .add 2557xxxxxxx");
  await conn.groupParticipantsUpdate(from, [`${num}@s.whatsapp.net`], "add");
  return reply("✅ Amewekwa kwenye group.");
});

// PROMOTE / DEMOTE
cmd({ pattern: "promote", desc: "Promote admin", category: "group", filename: __filename },
async (conn, m, mek, { from, reply }) => {
  const target = m.mentionedJid?.[0] || m.quoted?.sender;
  if (!target) return reply("Usage: .promote @mtu");
  await conn.groupParticipantsUpdate(from, [target], "promote");
  return reply("✅ Amefanywa admin.");
});

cmd({ pattern: "demote", desc: "Demote admin", category: "group", filename: __filename },
async (conn, m, mek, { from, reply }) => {
  const target = m.mentionedJid?.[0] || m.quoted?.sender;
  if (!target) return reply("Usage: .demote @mtu");
  await conn.groupParticipantsUpdate(from, [target], "demote");
  return reply("✅ Ameshushwa.");
});

// MUTE / UNMUTE / OPEN / CLOSE
cmd({ pattern: "mute", alias: ["close"], desc: "Close group", category: "group", filename: __filename },
async (conn, m, mek, { from, reply }) => {
  await conn.groupSettingUpdate(from, "announcement");
  return reply("🔒 Group imefungwa (admin only).");
});

cmd({ pattern: "unmute", alias: ["open"], desc: "Open group", category: "group", filename: __filename },
async (conn, m, mek, { from, reply }) => {
  await conn.groupSettingUpdate(from, "not_announcement");
  return reply("🔓 Group imefunguliwa.");
});

// LINK GC
cmd({ pattern: "linkgc", desc: "Group invite link", category: "group", filename: __filename },
async (conn, m, mek, { from, reply }) => {
  const code = await conn.groupInviteCode(from);
  return reply(`🔗 https://chat.whatsapp.com/${code}`);
});

// LIST ADMINS
cmd({ pattern: "listadmin", desc: "List group admins", category: "group", filename: __filename },
async (conn, m, mek, { from, reply }) => {
  const meta = await conn.groupMetadata(from);
  const admins = meta.participants.filter(p => p.admin).map(p => `• @${p.id.split('@')[0]}`).join('\n');
  return reply(`👑 Admins:\n${admins || "Hakuna"}`);
});

// ---------- FUN TZ ----------
const jokes = [
  "Mwalimu: Kwa nini umechelewa? Mwanafunzi: Nilikuwa nakimbizwa na ndoto.",
  "Dereva wa daladala: 'Kuna nafasi ya wawili nyuma!'—ukafika unaona mtu mmoja amekaa juu ya mzigo.",
  "Ngonjera: Kila mtu ana wakati wake, usikimbilie kufanana na mwenzio.",
  "Baba: Umeenda shule? Mwana: Ndiyo. Baba: Umejifunza nini? Mwana: Nidhamu ya kuja mapema."
];
const quotes = [
  "Kazi ngumu haina budi kuzaa matunda. — SILVER MD",
  "Usiogope kuanza kidogo, ogopa kutokuanza kabisa.",
  "Maji hufuata mkondo, lakini mwenye bidii hujitengenezea mkondo wake.",
  "Subira huvuta heri, haraka hupoteza njia."
];

cmd({ pattern: "vituko", alias: ["joke"], desc: "Vituko vya Kiswahili", category: "fun", filename: __filename },
async (conn, m, mek, { from, reply }) => {
  const t = jokes[Math.floor(Math.random() * jokes.length)];
  return reply(`😄 *Vituko vya Bongo*\n\n${t}`);
});

cmd({ pattern: "quote", alias: ["shairi", "ngonjera"], desc: "Swahili quotes", category: "fun", filename: __filename },
async (conn, m, mek, { from, reply }) => {
  const t = quotes[Math.floor(Math.random() * quotes.length)];
  return reply(`✨ *Shairi/Ngonjera*\n\n${t}`);
});

cmd({ pattern: "truth", desc: "Truth question", category: "fun", filename: __filename },
async (conn, m, mek, { from, reply }) => {
  const arr = ["Uliwahi kudanganya nani na ukakamatwa?", "Kitu gani unakihofia zaidi maishani?", "Nani unayempenda kuliko wote kwenye group hili?"];
  return reply(`🗣️ *TRUTH:* ${arr[Math.floor(Math.random() * arr.length)]}`);
});

cmd({ pattern: "dare", desc: "Dare challenge", category: "fun", filename: __filename },
async (conn, m, mek, { from, reply }) => {
  const arr = ["Tuma voice note ukimwimbia mtu unayempenda.", "Badilisha picha ya profaili kwa saa 1.", "Andika ujumbe wa mapenzi kwa mtu wa kwanza kwenye contacts zako."];
  return reply(`🔥 *DARE:* ${arr[Math.floor(Math.random() * arr.length)]}`);
});

cmd({ pattern: "cekjodoh", desc: "Love compatibility", category: "fun", filename: __filename },
async (conn, m, mek, { from, reply }) => {
  const names = getArgs(m);
  if (names.length < 2) return reply("Usage: .cekjodoh Jina1 Jina2");
  const pct = Math.floor(Math.random() * 101);
  return reply(`💘 *Jodoh Calculator*\n${names[0]} ❤️ ${names[1]}\nCompatibility: *${pct}%*`);
});

cmd({ pattern: "slot", desc: "Slot machine", category: "fun", filename: __filename },
async (conn, m, mek, { from, reply }) => {
  const emojis = ["🍒","🍋","🍇","7️⃣","⭐"];
  const spin = () => emojis[Math.floor(Math.random() * emojis.length)];
  const a = spin(), b = spin(), c = spin();
  const win = a === b && b === c;
  return reply(`🎰 ${a} | ${b} | ${c}\n${win ? "🎉 UMESHINDA!" : "😅 Jaribu tena."}`);
});


// ===== GROUP COUNT =====
cmd({ pattern: "groupcount", alias: ["gcount", "members", "gmembers"], desc: "Count group members", category: "group", filename: __filename },
async (conn, m, mek, { from, reply }) => {
  if (!m.isGroup) return reply("❌ Group only command.");
  try {
    const meta = await conn.groupMetadata(from);
    const total = meta.participants.length;
    const admins = meta.participants.filter(p => p.admin).length;
    const members = total - admins;
    const name = meta.subject || "Group";
    return reply(`👥 *${name}*\n\n📊 *Members:* ${total}\n👑 *Admins:* ${admins}\n👤 *Members:* ${members}`);
  } catch (e) {
    return reply("❌ Imeshindikana kupata idadi ya members: " + e.message);
  }
});
