const { cmd } = require('../command');
const { ttdl, igdl, fbdl, ytmp3, ytmp4, ytsearch } = require('ruhend-scraper');

const argsFrom = (m) => (m.body || '').trim().split(/\s+/).slice(1).join(' ').trim();
const pick = (obj, keys) => {
  if (!obj) return null;
  const stack = Array.isArray(obj) ? obj : [obj];
  for (const item of stack) {
    if (!item) continue;
    for (const k of keys) if (item[k]) return item[k];
    if (item.data) {
      const d = Array.isArray(item.data) ? item.data[0] : item.data;
      if (d) for (const k of keys) if (d[k]) return d[k];
    }
  }
  return null;
};

// .play / .song
cmd({ pattern: "play", alias: ["song", "mp3"], desc: "Download YouTube audio", category: "download", filename: __filename },
async (conn, m, mek, { from, reply }) => {
  const q = argsFrom(m);
  if (!q) return reply("Usage: .play jina la wimbo");
  await reply(`🔎 Inatafuta *${q}*...`);
  try {
    let url = q;
    if (!q.startsWith("http")) {
      const search = await ytsearch(q);
      const first = pick(search, ["url", "link", "videoUrl"]);
      url = first || (Array.isArray(search?.data) ? search.data[0]?.url : null);
    }
    if (!url) return reply("❌ Sikuipata wimbo.");
    const res = await ytmp3(url);
    const audio = pick(res, ["url", "download", "audio", "mp3"]);
    const title = pick(res, ["title", "name"]) || q;
    if (!audio) return reply("❌ Download link haikupatikana.");
    await conn.sendMessage(from, {
      audio: { url: audio },
      mimetype: "audio/mpeg",
      fileName: `${title}.mp3`,
      caption: `🎵 *${title}*`
    }, { quoted: mek });
  } catch (e) {
    console.log("PLAY ERR:", e.message);
    return reply("❌ Imeshindikana kupakua audio.");
  }
});

// .video / .ytmp4
cmd({ pattern: "ytmp4", alias: ["ytvideo"], desc: "Download YouTube video", category: "download", filename: __filename },
async (conn, m, mek, { from, reply }) => {
  const q = argsFrom(m);
  if (!q) return reply("Usage: .ytmp4 link au jina");
  await reply("🎬 Inapakua video...");
  try {
    let url = q;
    if (!q.startsWith("http")) {
      const search = await ytsearch(q);
      url = pick(search, ["url", "link"]) || (Array.isArray(search?.data) ? search.data[0]?.url : null);
    }
    if (!url) return reply("❌ Link haikupatikana.");
    const res = await ytmp4(url);
    const video = pick(res, ["url", "download", "video", "mp4"]);
    const title = pick(res, ["title", "name"]) || "video";
    if (!video) return reply("❌ Video link haikupatikana.");
    await conn.sendMessage(from, {
      video: { url: video },
      caption: `🎬 *${title}*`
    }, { quoted: mek });
  } catch (e) {
    console.log("YTMP4 ERR:", e.message);
    return reply("❌ Imeshindikana kupakua video.");
  }
});

// .tiktok
cmd({ pattern: "tiktok", alias: ["tt"], desc: "Download TikTok", category: "download", filename: __filename },
async (conn, m, mek, { from, reply }) => {
  const url = argsFrom(m);
  if (!url || !url.includes("http")) return reply("Usage: .tiktok <link>");
  await reply("⏳ Inapakua TikTok...");
  try {
    const res = await ttdl(url);
    const video = pick(res, ["video", "videoUrl", "nowm", "url", "download"]);
    const title = pick(res, ["title", "desc"]) || "TikTok";
    if (!video) return reply("❌ Video haikupatikana.");
    await conn.sendMessage(from, { video: { url: video }, caption: `🎵 *${title}*` }, { quoted: mek });
  } catch (e) {
    console.log("TT ERR:", e.message);
    return reply("❌ TikTok download imeshindikana.");
  }
});

// .tiktokmp3
cmd({ pattern: "tiktokmp3", alias: ["ttmp3"], desc: "TikTok audio", category: "download", filename: __filename },
async (conn, m, mek, { from, reply }) => {
  const url = argsFrom(m);
  if (!url || !url.includes("http")) return reply("Usage: .tiktokmp3 <link>");
  await reply("🎧 Inatoa audio...");
  try {
    const res = await ttdl(url);
    const music = pick(res, ["music", "audio", "musicUrl", "sound"]);
    const video = pick(res, ["video", "videoUrl", "nowm", "url"]);
    const title = pick(res, ["title", "desc"]) || "TikTok Audio";
    if (music) {
      return conn.sendMessage(from, { audio: { url: music }, mimetype: "audio/mpeg", fileName: `${title}.mp3` }, { quoted: mek });
    }
    if (video) {
      return conn.sendMessage(from, { audio: { url: video }, mimetype: "audio/mp4", fileName: `${title}.mp3` }, { quoted: mek });
    }
    return reply("❌ Audio haikupatikana.");
  } catch (e) {
    console.log("TTMP3 ERR:", e.message);
    return reply("❌ Imeshindikana.");
  }
});

// .ig / .instagram
cmd({ pattern: "ig", alias: ["instagram"], desc: "Download Instagram", category: "download", filename: __filename },
async (conn, m, mek, { from, reply }) => {
  const url = argsFrom(m);
  if (!url || !url.includes("http")) return reply("Usage: .ig <link>");
  await reply("⏳ Inapakua Instagram...");
  try {
    const res = await igdl(url);
    const media = pick(res, ["video", "url", "download", "image"]);
    if (!media) return reply("❌ Media haikupatikana.");
    const isVideo = String(media).match(/\.(mp4|mov)/i) || media.includes("video");
    if (isVideo) return conn.sendMessage(from, { video: { url: media }, caption: "📸 Instagram" }, { quoted: mek });
    return conn.sendMessage(from, { image: { url: media }, caption: "📸 Instagram" }, { quoted: mek });
  } catch (e) {
    console.log("IG ERR:", e.message);
    return reply("❌ Instagram imeshindikana.");
  }
});

// .fb / .facebook
cmd({ pattern: "fb", alias: ["facebook"], desc: "Download Facebook video", category: "download", filename: __filename },
async (conn, m, mek, { from, reply }) => {
  const url = argsFrom(m);
  if (!url || !url.includes("http")) return reply("Usage: .fb <link>");
  await reply("⏳ Inapakua Facebook...");
  try {
    const res = await fbdl(url);
    const media = pick(res, ["video", "url", "download", "sd", "hd"]);
    if (!media) return reply("❌ Video haikupatikana.");
    return conn.sendMessage(from, { video: { url: media }, caption: "📘 Facebook Video" }, { quoted: mek });
  } catch (e) {
    console.log("FB ERR:", e.message);
    return reply("❌ Facebook imeshindikana.");
  }
});

// .bongoflava
cmd({ pattern: "bongoflava", alias: ["bongo"], desc: "Search Bongo Flava music", category: "download", filename: __filename },
async (conn, m, mek, { from, reply }) => {
  const q = argsFrom(m) || "Bongo Flava mix";
  await reply(`🇹🇿 Inatafuta Bongo: *${q}*...`);
  try {
    const search = await ytsearch(`Bongo Flava ${q}`);
    const url = pick(search, ["url", "link"]) || (Array.isArray(search?.data) ? search.data[0]?.url : null);
    if (!url) return reply("❌ Haikupatikana.");
    const res = await ytmp3(url);
    const audio = pick(res, ["url", "download", "audio", "mp3"]);
    const title = pick(res, ["title", "name"]) || q;
    if (!audio) return reply("❌ Audio haikupatikana.");
    return conn.sendMessage(from, { audio: { url: audio }, mimetype: "audio/mpeg", fileName: `${title}.mp3` }, { quoted: mek });
  } catch (e) {
    console.log("BONGO ERR:", e.message);
    return reply("❌ Bongo search imeshindikana.");
  }
});
