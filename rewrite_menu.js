const fs = require("fs");
const p = "plugins/menu.js";
let s = fs.readFileSync(p, "utf8");

const channelLink = "https://whatsapp.com/channel/0029VbC40uK8qIzrQNipVI1g";

const newMenu = `const config = require('../config');
const { cmd } = require('../command');

cmd({
  pattern: "menu",
  alias: ["help", "allmenu"],
  desc: "Show bot menu",
  category: "main",
  filename: __filename
}, async (conn, m, mek, { from, reply }) => {
  const prefix = config.PREFIX || '.';
  const botName = config.BOT_NAME || 'SILVER MD';
  const ownerName = config.OWNER_NAME || 'Silvest';
  const mode = (conn.session?.settings?.MODE) || (process.env.MODE || config.MODE || 'public');
  const uptime = process.uptime();
  const h = Math.floor(uptime / 3600);
  const mn = Math.floor((uptime % 3600) / 60);
  const sc = Math.floor(uptime % 60);

  let menu = \`*╭┈───〔 \${botName} 〕┈───⊷*\\n\`;
  menu += \`*├✦ Owner:* \${ownerName}\\n\`;
  menu += \`*├✦ Commands:* 100+\\n\`;
  menu += \`*├✦ Runtime:* \${h}h \${mn}m \${sc}s\\n\`;
  menu += \`*├✦ Prefix:* \${prefix}\\n\`;
  menu += \`*├✦ Mode:* \${mode}\\n\`;
  menu += \`*├✦ Version:* ᴜʟᴛʀᴀ\\n\`;
  menu += \`*╰───────────────────⊷*\\n\\n\`;

  menu += \`\`『 MAIN 』
╭───────────────────⊷
*┋ ⬡ \${prefix}menu*
*┋ ⬡ \${prefix}ping*
*┋ ⬡ \${prefix}uptime*
*┋ ⬡ \${prefix}help*
*╰───────────────────⊷*
\`\`;

  menu += \`\`『 AI 』
╭───────────────────⊷
*┋ ⬡ \${prefix}ai*
*┋ ⬡ \${prefix}gpt*
*┋ ⬡ \${prefix}gemini*
*┋ ⬡ \${prefix}deepseek*
*┋ ⬡ \${prefix}imagine*
*╰───────────────────⊷*
\`\`;

  menu += \`\`『 DOWNLOAD 』
╭───────────────────⊷
*┋ ⬡ \${prefix}play*
*┋ ⬡ \${prefix}song*
*┋ ⬡ \${prefix}video*
*┋ ⬡ \${prefix}ytmp4*
*┋ ⬡ \${prefix}tiktok*
*┋ ⬡ \${prefix}tiktokmp3*
*┋ ⬡ \${prefix}ig*
*┋ ⬡ \${prefix}fb*
*┋ ⬡ \${prefix}bongoflava*
*╰───────────────────⊷*
\`\`;

  menu += \`\`『 GROUP 』
╭───────────────────⊷
*┋ ⬡ \${prefix}tagall*
*┋ ⬡ \${prefix}hidetag*
*┋ ⬡ \${prefix}kick*
*┋ ⬡ \${prefix}add*
*┋ ⬡ \${prefix}promote*
*┋ ⬡ \${prefix}demote*
*┋ ⬡ \${prefix}mute*
*┋ ⬡ \${prefix}unmute*
*┋ ⬡ \${prefix}linkgc*
*┋ ⬡ \${prefix}listadmin*
*╰───────────────────⊷*
\`\`;

  menu += \`\`『 FUN 』
╭───────────────────⊷
*┋ ⬡ \${prefix}vituko*
*┋ ⬡ \${prefix}joke*
*┋ ⬡ \${prefix}quote*
*┋ ⬡ \${prefix}truth*
*┋ ⬡ \${prefix}dare*
*┋ ⬡ \${prefix}slot*
*┋ ⬡ \${prefix}cekjodoh*
*╰───────────────────⊷*
\`\`;

  menu += \`\`『 SETTINGS 』
╭───────────────────⊷
*┋ ⬡ \${prefix}mode*
*┋ ⬡ \${prefix}public*
*┋ ⬡ \${prefix}private*
*┋ ⬡ \${prefix}antidelete*
*┋ ⬡ \${prefix}antiviewonce*
*┋ ⬡ \${prefix}antilink*
*┋ ⬡ \${prefix}welcome*
*┋ ⬡ \${prefix}goodbye*
*┋ ⬡ \${prefix}autoview*
*┋ ⬡ \${prefix}autolike*
*┋ ⬡ \${prefix}autoread*
*┋ ⬡ \${prefix}autotyping*
*┋ ⬡ \${prefix}autorecording*
*┋ ⬡ \${prefix}autoonline*
*╰───────────────────⊷*
\`\`;

  menu += \`\\n📢 *Channel yetu:* \${channelLink}\\n\`;
  menu += \`\\n*╭┈───〔 \${botName} 〕┈───⊷*\\n\`;
  menu += \`*╰── © \${new Date().getFullYear()} \${ownerName} 🇹🇿 ──⊷*\\n\`;

  return reply(menu);
});
`;

fs.writeFileSync(p, newMenu);
console.log("MENU_REWRITTEN");
