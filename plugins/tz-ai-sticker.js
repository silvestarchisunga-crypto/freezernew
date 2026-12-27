const { cmd } = require('../command');
const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');
const axios = require('axios');

const argsFrom = (m) => (m.body || '').trim().split(/\s+/).slice(1).join(' ').trim();

// .imagine - free Pollinations image
cmd({ pattern: "imagine", alias: ["img", "gen"], desc: "Generate AI image", category: "ai", filename: __filename },
async (conn, m, mek, { from, reply }) => {
  const prompt = argsFrom(m);
  if (!prompt) return reply("Usage: .imagine paka mwenye miwani");
  await reply("🎨 Inatengeneza picha...");
  try {
    const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=1024&height=1024&nologo=true`;
    return conn.sendMessage(from, { image: { url }, caption: `🎨 *${prompt}*` }, { quoted: mek });
  } catch (e) {
    return reply("❌ Imeshindikana kutengeneza picha.");
  }
});

// .sticker / .s using ffmpeg (no sharp)
cmd({ pattern: "sticker", alias: ["s", "stiker"], desc: "Make sticker", category: "sticker", filename: __filename },
async (conn, m, mek, { from, reply }) => {
  const quoted = m.quoted ? m.quoted : m;
  const mime = (quoted.msg || quoted).mimetype || "";
  if (!/image|video|webp/.test(mime)) return reply("Usage: reply picha/video kisha .sticker");

  await reply("🧩 Inatengeneza sticker...");
  try {
    const buf = await conn.downloadMediaMessage(quoted);
    const inFile = path.join('/tmp', `in_${Date.now()}`);
    const outFile = path.join('/tmp', `out_${Date.now()}.webp`);
    fs.writeFileSync(inFile, buf);

    const isVid = /video/.test(mime);
    const args = isVid
      ? ['-y','-i',inFile,'-t','6','-vf','scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=black','-vcodec','libwebp','-loop','0','-ss','00:00:00','-an',outFile]
      : ['-y','-i',inFile,'-vf','scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=black','-vcodec','libwebp',outFile];

    await new Promise((res, rej) => execFile('ffmpeg', args, (e) => e ? rej(e) : res()));
    const webp = fs.readFileSync(outFile);

    await conn.sendMessage(from, { sticker: webp }, { quoted: mek });
    try { fs.unlinkSync(inFile); fs.unlinkSync(outFile); } catch {}
  } catch (e) {
    console.log("STICKER ERR:", e.message);
    return reply("❌ Sticker imeshindikana (hakikisha ffmpeg ipo).");
  }
});

// .toimg
cmd({ pattern: "toimg", alias: ["toimage"], desc: "Sticker to image", category: "sticker", filename: __filename },
async (conn, m, mek, { from, reply }) => {
  const quoted = m.quoted ? m.quoted : m;
  if (!quoted || !quoted.msg?.mimetype?.includes("webp")) return reply("Reply sticker kisha .toimg");
  await reply("🖼️ Inabadilisha...");
  try {
    const buf = await conn.downloadMediaMessage(quoted);
    const inFile = path.join('/tmp', `st_${Date.now()}.webp`);
    const outFile = path.join('/tmp', `img_${Date.now()}.png`);
    fs.writeFileSync(inFile, buf);
    await new Promise((res, rej) => execFile('ffmpeg', ['-y','-i',inFile,outFile], e => e ? rej(e) : res()));
    const png = fs.readFileSync(outFile);
    await conn.sendMessage(from, { image: png, caption: "🖼️ Converted by SILVER MD" }, { quoted: mek });
  } catch (e) {
    return reply("❌ Imeshindikana.");
  }
});
