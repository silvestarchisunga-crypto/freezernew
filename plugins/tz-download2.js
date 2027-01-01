const { cmd } = require('../command');
const axios = require('axios');

// ===== APK DOWNLOAD (apkpure search) =====
cmd({ pattern: "apk", desc: "Download APK", category: "download", filename: __filename },
async (conn, m, mek, { from, reply }) => {
    const q = (m.body || '').trim().split(/\s+/).slice(1).join(' ');
    if (!q) return reply("Usage: .apk whatsapp");
    await reply(`🔎 Inatafuta APK: *${q}*...`);
    try {
        const { data } = await axios.get(`https://api.apkpure.com/v1/search?q=${encodeURIComponent(q)}`, { timeout: 10000 });
        if (!data || !data.length) return reply("❌ APK haikupatikana.");
        const first = data[0];
        return reply(`📦 *APK:* ${first.name}\n🔗 ${first.link || 'https://apkpure.com' + first.path}`);
    } catch (e) { return reply("❌ APK download failed."); }
});

// ===== TWITTER DOWNLOAD =====
cmd({ pattern: "twitter", alias: ["twdl"], desc: "Download Twitter video", category: "download", filename: __filename },
async (conn, m, mek, { from, reply }) => {
    const url = (m.body || '').trim().split(/\s+/)[1];
    if (!url || !url.includes('twitter') && !url.includes('x.com')) return reply("Usage: .twitter <link>");
    await reply("⏳ Inapakua Twitter...");
    try {
        const api = await axios.get(`https://api.vxtwitter.com/Twitter/status/${url.split('/status/')[1].split('?')[0]}`, { timeout: 10000 });
        const media = api.data.mediaURLs?.[0];
        if (!media) return reply("❌ Media haikupatikana.");
        return conn.sendMessage(from, { video: { url: media }, caption: "🐦 Twitter Video" }, { quoted: mek });
    } catch (e) { return reply("❌ Twitter download failed."); }
});

// ===== GOOGLE DRIVE =====
cmd({ pattern: "gdrive", alias: ["gd"], desc: "Download Google Drive", category: "download", filename: __filename },
async (conn, m, mek, { from, reply }) => {
    const url = (m.body || '').trim().split(/\s+/)[1];
    if (!url || !url.includes('drive.google.com')) return reply("Usage: .gdrive <link>");
    await reply("⏳ Inapakua Google Drive...");
    try {
        const id = url.match(/[-\w]{25,}/)?.[0];
        if (!id) return reply("❌ ID haikupatikana.");
        const dl = `https://drive.google.com/uc?export=download&id=${id}`;
        return conn.sendMessage(from, { document: { url: dl }, fileName: 'gdrive-file', mimetype: 'application/octet-stream' }, { quoted: mek });
    } catch (e) { return reply("❌ GDrive failed."); }
});

// ===== SPOTIFY =====
cmd({ pattern: "spotify", desc: "Download Spotify track", category: "download", filename: __filename },
async (conn, m, mek, { from, reply }) => {
    const url = (m.body || '').trim().split(/\s+/)[1];
    if (!url || !url.includes('spotify.com')) return reply("Usage: .spotify <link>");
    await reply("⏳ Inapakua Spotify...");
    try {
        const { data } = await axios.get(`https://api.spotifydown.com/download/${url.split('/track/')[1]?.split('?')[0]}`, { timeout: 10000 });
        if (!data.success) return reply("❌ Spotify failed.");
        return conn.sendMessage(from, { audio: { url: data.link }, mimetype: 'audio/mpeg' }, { quoted: mek });
    } catch (e) { return reply("❌ Spotify failed."); }
});

// ===== MEDIAFIRE =====
cmd({ pattern: "mediafire", alias: ["mf"], desc: "Download Mediafire", category: "download", filename: __filename },
async (conn, m, mek, { from, reply }) => {
    const url = (m.body || '').trim().split(/\s+/)[1];
    if (!url || !url.includes('mediafire.com')) return reply("Usage: .mediafire <link>");
    await reply("⏳ Inapakua Mediafire...");
    try {
        const { data } = await axios.get(url, { timeout: 10000 });
        const dl = data.match(/href="(https:\/\/download[^"]+)"/)?.[1];
        if (!dl) return reply("❌ Link haikupatikana.");
        return conn.sendMessage(from, { document: { url: dl }, fileName: 'mediafire-file', mimetype: 'application/octet-stream' }, { quoted: mek });
    } catch (e) { return reply("❌ Mediafire failed."); }
});

// ===== MOVIE =====
cmd({ pattern: "movie", desc: "Search movie", category: "download", filename: __filename },
async (conn, m, mek, { from, reply }) => {
    const q = (m.body || '').trim().split(/\s+/).slice(1).join(' ');
    if (!q) return reply("Usage: .movie Inception");
    try {
        const { data } = await axios.get(`https://api.themoviedb.org/3/search/movie?api_key=${process.env.TMDB_API_KEY || ''}&query=${encodeURIComponent(q)}`, { timeout: 10000 });
        if (!data.results || !data.results.length) return reply("❌ Movie haikupatikana.");
        const m1 = data.results[0];
        return reply(`🎬 *${m1.title}* (${m1.release_date?.slice(0,4)})\n⭐ ${m1.vote_average}/10\n📝 ${m1.overview}`);
    } catch (e) { return reply("❌ Movie search failed."); }
});
