const config = require('../config');
const { cmd, commands } = require('../command');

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
  const channelLink = 'https://whatsapp.com/channel/0029VbC40uK8qIzrQNipVI1g';

  let menu = '';
  menu += '*╭┈───〔 ' + botName + ' 〕┈───⊷*\n';
  menu += '*├✦ Owner:* ' + ownerName + '\n';
  menu += '*├✦ Commands:* ' + commands.length + '\n';
  menu += '*├✦ Runtime:* ' + h + 'h ' + mn + 'm ' + sc + 's\n';
  menu += '*├✦ Prefix:* ' + prefix + '\n';
  menu += '*├✦ Mode:* ' + mode + '\n';
  menu += '*├✦ Version:* ᴜʟᴛʀᴀ\n';
  menu += '*╰───────────────────⊷*\n';
  menu += '\u200e'.repeat(4000) + '\n';

  menu += '『 MAIN 』\n';
  menu += '╭───────────────────⊷\n';
  menu += '*┋ ⬡ ' + prefix + 'menu*\n';
  menu += '*┋ ⬡ ' + prefix + 'ping*\n';
  menu += '*┋ ⬡ ' + prefix + 'uptime*\n';
  menu += '*┋ ⬡ ' + prefix + 'help*\n';
  menu += '╰───────────────────⊷\n\n';

  menu += '『 AI 』\n';
  menu += '╭───────────────────⊷\n';
  menu += '*┋ ⬡ ' + prefix + 'ai*\n';
  menu += '*┋ ⬡ ' + prefix + 'gpt*\n';
  menu += '*┋ ⬡ ' + prefix + 'gemini*\n';
  menu += '*┋ ⬡ ' + prefix + 'deepseek*\n';
  menu += '*┋ ⬡ ' + prefix + 'imagine*\n';
  menu += '╰───────────────────⊷\n\n';

  menu += '『 DOWNLOAD 』\n';
  menu += '╭───────────────────⊷\n';
  menu += '*┋ ⬡ ' + prefix + 'play*\n';
  menu += '*┋ ⬡ ' + prefix + 'song*\n';
  menu += '*┋ ⬡ ' + prefix + 'video*\n';
  menu += '*┋ ⬡ ' + prefix + 'ytmp4*\n';
  menu += '*┋ ⬡ ' + prefix + 'tiktok*\n';
  menu += '*┋ ⬡ ' + prefix + 'tiktokmp3*\n';
  menu += '*┋ ⬡ ' + prefix + 'ig*\n';
  menu += '*┋ ⬡ ' + prefix + 'fb*\n';
  menu += '*┋ ⬡ ' + prefix + 'bongoflava*\n';
  menu += '╰───────────────────⊷\n\n';

  menu += '『 GROUP 』\n';
  menu += '╭───────────────────⊷\n';
  menu += '*┋ ⬡ ' + prefix + 'tagall*\n';
  menu += '*┋ ⬡ ' + prefix + 'hidetag*\n';
  menu += '*┋ ⬡ ' + prefix + 'kick*\n';
  menu += '*┋ ⬡ ' + prefix + 'add*\n';
  menu += '*┋ ⬡ ' + prefix + 'promote*\n';
  menu += '*┋ ⬡ ' + prefix + 'demote*\n';
  menu += '*┋ ⬡ ' + prefix + 'mute*\n';
  menu += '*┋ ⬡ ' + prefix + 'unmute*\n';
  menu += '*┋ ⬡ ' + prefix + 'linkgc*\n';
  menu += '*┋ ⬡ ' + prefix + 'listadmin*\n';
  menu += '*┋ ⬡ ' + prefix + 'groupcount*\n';
  menu += '╰───────────────────⊷\n\n';

  menu += '『 FUN 』\n';
  menu += '╭───────────────────⊷\n';
  menu += '*┋ ⬡ ' + prefix + 'vituko*\n';
  menu += '*┋ ⬡ ' + prefix + 'joke*\n';
  menu += '*┋ ⬡ ' + prefix + 'quote*\n';
  menu += '*┋ ⬡ ' + prefix + 'truth*\n';
  menu += '*┋ ⬡ ' + prefix + 'dare*\n';
  menu += '*┋ ⬡ ' + prefix + 'slot*\n';
  menu += '*┋ ⬡ ' + prefix + 'cekjodoh*\n';
  menu += '╰───────────────────⊷\n\n';

  menu += '『 SETTINGS 』\n';
  menu += '╭───────────────────⊷\n';
  menu += '*┋ ⬡ ' + prefix + 'mode*\n';
  menu += '*┋ ⬡ ' + prefix + 'public*\n';
  menu += '*┋ ⬡ ' + prefix + 'private*\n';
  menu += '*┋ ⬡ ' + prefix + 'antidelete*\n';
  menu += '*┋ ⬡ ' + prefix + 'antiviewonce*\n';
  menu += '*┋ ⬡ ' + prefix + 'antilink*\n';
  menu += '*┋ ⬡ ' + prefix + 'welcome*\n';
  menu += '*┋ ⬡ ' + prefix + 'goodbye*\n';
  menu += '*┋ ⬡ ' + prefix + 'autoview*\n';
  menu += '*┋ ⬡ ' + prefix + 'autolike*\n';
  menu += '*┋ ⬡ ' + prefix + 'autoread*\n';
  menu += '*┋ ⬡ ' + prefix + 'autotyping*\n';
  menu += '*┋ ⬡ ' + prefix + 'autorecording*\n';
  menu += '*┋ ⬡ ' + prefix + 'autoonline*\n';
  menu += '*┋ ⬡ ' + prefix + 'autoreact*\n';
  menu += '*┋ ⬡ ' + prefix + 'antispam*\n';
  menu += '*┋ ⬡ ' + prefix + 'anticall*\n';
  menu += '*┋ ⬡ ' + prefix + 'autostatusreply*\n';
  menu += '╰───────────────────⊷\n\n';

  
  menu += '『 OWNER 』\n';
  menu += '╭───────────────────⊷\n';
  menu += '*┋ ⬡ ' + prefix + 'alive*\n';
  menu += '*┋ ⬡ ' + prefix + 'owner*\n';
  menu += '*┋ ⬡ ' + prefix + 'info*\n';
  menu += '*┋ ⬡ ' + prefix + 'speed*\n';
  menu += '*┋ ⬡ ' + prefix + 'donate*\n';
  menu += '*┋ ⬡ ' + prefix + 'restart*\n';
  menu += '*┋ ⬡ ' + prefix + 'pair*\n';
  menu += '*┋ ⬡ ' + prefix + 'listpair*\n';
  menu += '*┋ ⬡ ' + prefix + 'delpair*\n';
  menu += '*┋ ⬡ ' + prefix + 'botname*\n';
  menu += '*┋ ⬡ ' + prefix + 'ownername*\n';
  menu += '*┋ ⬡ ' + prefix + 'prefix*\n';
  menu += '*┋ ⬡ ' + prefix + 'broadcast*\n';
  menu += '╰───────────────────⊷\n\n';

  menu += '『 TOOLS 』\n';
  menu += '╭───────────────────⊷\n';
  menu += '*┋ ⬡ ' + prefix + 'calc*\n';
  menu += '*┋ ⬡ ' + prefix + 'weather*\n';
  menu += '*┋ ⬡ ' + prefix + 'shortlink*\n';
  menu += '*┋ ⬡ ' + prefix + 'ipinfo*\n';
  menu += '*┋ ⬡ ' + prefix + 'whois*\n';
  menu += '*┋ ⬡ ' + prefix + 'uuid*\n';
  menu += '*┋ ⬡ ' + prefix + 'password*\n';
  menu += '*┋ ⬡ ' + prefix + 'hash*\n';
  menu += '*┋ ⬡ ' + prefix + 'base64*\n';
  menu += '*┋ ⬡ ' + prefix + 'unbase64*\n';
  menu += '*┋ ⬡ ' + prefix + 'translate*\n';
  menu += '*┋ ⬡ ' + prefix + 'currency*\n';
  menu += '*┋ ⬡ ' + prefix + 'news*\n';
  menu += '*┋ ⬡ ' + prefix + 'tempmail*\n';
  menu += '*┋ ⬡ ' + prefix + 'warn*\n';
  menu += '*┋ ⬡ ' + prefix + 'del*\n';
  menu += '*┋ ⬡ ' + prefix + 'edit*\n';
  menu += '*┋ ⬡ ' + prefix + 'groupinfo*\n';
  menu += '╰───────────────────⊷\n\n';

  menu += '『 STICKER 』\n';
  menu += '╭───────────────────⊷\n';
  menu += '*┋ ⬡ ' + prefix + 'sticker*\n';
  menu += '*┋ ⬡ ' + prefix + 'toimg*\n';
  menu += '*┋ ⬡ ' + prefix + 'take*\n';
  menu += '*┋ ⬡ ' + prefix + 'attp*\n';
  menu += '*┋ ⬡ ' + prefix + 'qc*\n';
  menu += '*┋ ⬡ ' + prefix + 'brat*\n';
  menu += '*┋ ⬡ ' + prefix + 'removebg*\n';
  menu += '*┋ ⬡ ' + prefix + 'hd*\n';
  menu += '*┋ ⬡ ' + prefix + 'tomp3*\n';
  menu += '*┋ ⬡ ' + prefix + 'tts*\n';
  menu += '*┋ ⬡ ' + prefix + 'ssweb*\n';
  menu += '*┋ ⬡ ' + prefix + 'tourl*\n';
  menu += '╰───────────────────⊷\n\n';

  menu += '『 DOWNLOAD 2 』\n';
  menu += '╭───────────────────⊷\n';
  menu += '*┋ ⬡ ' + prefix + 'apk*\n';
  menu += '*┋ ⬡ ' + prefix + 'twitter*\n';
  menu += '*┋ ⬡ ' + prefix + 'gdrive*\n';
  menu += '*┋ ⬡ ' + prefix + 'spotify*\n';
  menu += '*┋ ⬡ ' + prefix + 'mediafire*\n';
  menu += '*┋ ⬡ ' + prefix + 'movie*\n';
  menu += '*┋ ⬡ ' + prefix + 'save*\n';
  menu += '*┋ ⬡ ' + prefix + 'status*\n';
  menu += '╰───────────────────⊷\n\n';

  menu += '『 AI 2 』\n';
  menu += '╭───────────────────⊷\n';
  menu += '*┋ ⬡ ' + prefix + 'copilot*\n';
  menu += '*┋ ⬡ ' + prefix + 'aisong*\n';
  menu += '*┋ ⬡ ' + prefix + 'openai*\n';
  menu += '*┋ ⬡ ' + prefix + 'ask*\n';
  menu += '*┋ ⬡ ' + prefix + 'chatbot*\n';
  menu += '*┋ ⬡ ' + prefix + 'summarize*\n';
  menu += '*┋ ⬡ ' + prefix + 'aireset*\n';
  menu += '╰───────────────────⊷\n\n';

  menu += '『 ISLAMIC 』\n';
  menu += '╭───────────────────⊷\n';
  menu += '*┋ ⬡ ' + prefix + 'ayah*\n';
  menu += '*┋ ⬡ ' + prefix + 'hadith*\n';
  menu += '*┋ ⬡ ' + prefix + 'quran*\n';
  menu += '*┋ ⬡ ' + prefix + 'bible*\n';
  menu += '╰───────────────────⊷\n\n';

  menu += '『 FUN 2 』\n';
  menu += '╭───────────────────⊷\n';
  menu += '*┋ ⬡ ' + prefix + '8ball*\n';
  menu += '*┋ ⬡ ' + prefix + 'compliment*\n';
  menu += '*┋ ⬡ ' + prefix + 'ship*\n';
  menu += '*┋ ⬡ ' + prefix + 'truth2*\n';
  menu += '*┋ ⬡ ' + prefix + 'dare2*\n';
  menu += '*┋ ⬡ ' + prefix + 'flip*\n';
  menu += '*┋ ⬡ ' + prefix + 'roll*\n';
  menu += '*┋ ⬡ ' + prefix + 'fakta*\n';
  menu += '*┋ ⬡ ' + prefix + 'suit*\n';
  menu += '*┋ ⬡ ' + prefix + 'tictactoe*\n';
  menu += '╰───────────────────⊷\n\n';

  menu += '『 UTILITY 』\n';
  menu += '╭───────────────────⊷\n';
  menu += '*┋ ⬡ ' + prefix + 'time*\n';
  menu += '*┋ ⬡ ' + prefix + 'date*\n';
  menu += '*┋ ⬡ ' + prefix + 'binary*\n';
  menu += '*┋ ⬡ ' + prefix + 'google*\n';
  menu += '╰───────────────────⊷\n\n';

  menu += '*╭┈───〔 ' + botName + ' 〕┈───⊷*\n';
  menu += '*╰── © ' + new Date().getFullYear() + ' ' + ownerName + ' 🇹🇿 ──⊷*';

  let ctxInfo = { forwardingScore: 999, isForwarded: true };
  try {
    const meta = await conn.newsletterMetadata('invite', '0029VbC40uK8qIzrQNipVI1g');
    if (meta?.id) {
      ctxInfo.forwardedNewsletterMessageInfo = {
        newsletterJid: meta.id,
        newsletterName: botName,
        serverMessageId: 1
      };
      console.log('CHANNEL JID:', meta.id);
    }
  } catch (e) { console.log('CHANNEL ERR:', e.message); }
  return conn.sendMessage(from, {
    image: { url: config.MENU_IMAGE_URL },
    caption: menu,
    contextInfo: ctxInfo
  }, { quoted: mek });
});
