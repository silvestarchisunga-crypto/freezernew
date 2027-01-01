const { cmd } = require('../command');
const axios = require('axios');

// ===== TOOLS: CALC =====
cmd({ pattern: "calc", desc: "Calculator", category: "tools", filename: __filename },
async (conn, m, mek, { from, reply }) => {
    const expr = (m.body || '').trim().split(/\s+/).slice(1).join(' ');
    if (!expr) return reply("Usage: .calc 2+2*5");
    try {
        const result = Function('"use strict";return (' + expr + ')')();
        return reply(`🧮 *${expr}* = *${result}*`);
    } catch (e) { return reply("❌ Invalid expression."); }
});

// ===== TOOLS: WEATHER =====
cmd({ pattern: "weather", desc: "Weather by city", category: "tools", filename: __filename },
async (conn, m, mek, { from, reply }) => {
    const city = (m.body || '').trim().split(/\s+/).slice(1).join(' ');
    if (!city) return reply("Usage: .weather Dar es Salaam");
    try {
        const { data } = await axios.get(`https://wttr.in/${encodeURIComponent(city)}?format=j1`, { timeout: 10000 });
        const c = data.current_condition[0];
        return reply(`🌤️ *Weather: ${city}*\n🌡️ Temp: ${c.temp_C}°C (feels ${c.FeelsLikeC}°C)\n💧 Humidity: ${c.humidity}%\n💨 Wind: ${c.windspeedKmph} km/h\n☁️ ${c.weatherDesc[0].value}`);
    } catch (e) { return reply("❌ Weather lookup failed."); }
});

// ===== TOOLS: SHORTLINK =====
cmd({ pattern: "shortlink", alias: ["shorten"], desc: "Shorten URL", category: "tools", filename: __filename },
async (conn, m, mek, { from, reply }) => {
    const url = (m.body || '').trim().split(/\s+/)[1];
    if (!url || !url.startsWith('http')) return reply("Usage: .shortlink https://example.com");
    try {
        const { data } = await axios.get(`https://tinyurl.com/api-create.php?url=${encodeURIComponent(url)}`, { timeout: 8000 });
        return reply(`🔗 *Short URL:* ${data}`);
    } catch (e) { return reply("❌ Shortlink failed."); }
});

// ===== TOOLS: IPINFO =====
cmd({ pattern: "ipinfo", alias: ["ip"], desc: "IP info", category: "tools", filename: __filename },
async (conn, m, mek, { from, reply }) => {
    const ip = (m.body || '').trim().split(/\s+/)[1] || '';
    try {
        const { data } = await axios.get(`https://ipapi.co/${ip}/json/`, { timeout: 8000 });
        if (data.error) return reply("❌ " + (data.reason || "Invalid IP"));
        return reply(`🌐 *IP: ${data.ip}*\n📍 ${data.city}, ${data.region}, ${data.country_name}\n📡 ISP: ${data.org}\n🕒 TZ: ${data.timezone}`);
    } catch (e) { return reply("❌ IP lookup failed."); }
});

// ===== TOOLS: WHOIS =====
cmd({ pattern: "whois", desc: "Whois domain", category: "tools", filename: __filename },
async (conn, m, mek, { from, reply }) => {
    const domain = (m.body || '').trim().split(/\s+/)[1];
    if (!domain) return reply("Usage: .whois example.com");
    try {
        const { data } = await axios.get(`https://rdap.org/domain/${encodeURIComponent(domain)}`, { timeout: 10000 });
        const events = (data.events || []).map(e => `${e.eventAction}: ${new Date(e.eventDate).toLocaleDateString()}`).join('\n');
        return reply(`🔍 *Whois: ${domain}*\n📅 ${events || 'No data'}\n🏢 Registrar: ${data.entities?.[0]?.vcardArray?.[1]?.find(x => x[0] === 'fn')?.[3] || 'Unknown'}`);
    } catch (e) { return reply("❌ Whois lookup failed."); }
});

// ===== TOOLS: UUID =====
cmd({ pattern: "uuid", desc: "Generate UUID", category: "tools", filename: __filename },
async (conn, m, mek, { from, reply }) => {
    const crypto = require('crypto');
    return reply("🔑 " + crypto.randomUUID());
});

// ===== TOOLS: PASSWORD =====
cmd({ pattern: "password", alias: ["genpass"], desc: "Generate password", category: "tools", filename: __filename },
async (conn, m, mek, { from, reply }) => {
    const len = Math.min(64, Math.max(6, Number((m.body || '').split(/\s+/)[1] || 16)));
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
    let pass = '';
    for (let i = 0; i < len; i++) pass += chars[Math.floor(Math.random() * chars.length)];
    return reply(`🔐 *Password (${len} chars):*\n\`${pass}\``);
});

// ===== TOOLS: HASH =====
cmd({ pattern: "hash", desc: "Hash text (md5/sha256)", category: "tools", filename: __filename },
async (conn, m, mek, { from, reply }) => {
    const text = (m.body || '').trim().split(/\s+/).slice(1).join(' ');
    if (!text) return reply("Usage: .hash some text");
    const crypto = require('crypto');
    const md5 = crypto.createHash('md5').update(text).digest('hex');
    const sha256 = crypto.createHash('sha256').update(text).digest('hex');
    return reply(`🔐 *Hashes:*\nMD5: \`${md5}\`\nSHA256: \`${sha256}\``);
});

// ===== TOOLS: BASE64 =====
cmd({ pattern: "base64", desc: "Encode to base64", category: "tools", filename: __filename },
async (conn, m, mek, { from, reply }) => {
    const text = (m.body || '').trim().split(/\s+/).slice(1).join(' ');
    if (!text) return reply("Usage: .base64 hello");
    return reply("🔐 " + Buffer.from(text).toString('base64'));
});

cmd({ pattern: "unbase64", desc: "Decode base64", category: "tools", filename: __filename },
async (conn, m, mek, { from, reply }) => {
    const text = (m.body || '').trim().split(/\s+/).slice(1).join(' ');
    if (!text) return reply("Usage: .unbase64 aGVsbG8=");
    try { return reply("🔓 " + Buffer.from(text, 'base64').toString('utf8')); }
    catch (e) { return reply("❌ Invalid base64."); }
});

// ===== TOOLS: TRANSLATE =====
cmd({ pattern: "translate", alias: ["tr2"], desc: "Translate text", category: "tools", filename: __filename },
async (conn, m, mek, { from, reply }) => {
    const args = (m.body || '').trim().split(/\s+/).slice(1);
    if (args.length < 2) return reply("Usage: .translate en habari");
    const target = args[0]; const text = args.slice(1).join(' ');
    try {
        const { data } = await axios.get(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=auto|${target}`, { timeout: 10000 });
        return reply(`🌍 *Translate (${target}):*\n${data.responseData.translatedText}`);
    } catch (e) { return reply("❌ Translate failed."); }
});

// ===== TOOLS: NEWS =====
cmd({ pattern: "news", desc: "Latest news", category: "tools", filename: __filename },
async (conn, m, mek, { from, reply }) => {
    try {
        const { data } = await axios.get('https://newsapi.org/v2/top-headlines?country=us&pageSize=5&apiKey=' + (process.env.NEWS_API_KEY || ''), { timeout: 10000 });
        if (data.status !== 'ok') return reply("❌ News API key haipo kwenye .env (NEWS_API_KEY)");
        const list = data.articles.slice(0, 5).map((a, i) => `${i + 1}. ${a.title}`).join('\n');
        return reply(`📰 *Top News:*\n${list}`);
    } catch (e) { return reply("❌ News failed."); }
});

// ===== FUN: 8BALL =====
cmd({ pattern: "8ball", desc: "Magic 8-ball", category: "fun", filename: __filename },
async (conn, m, mek, { from, reply }) => {
    const q = (m.body || '').trim().split(/\s+/).slice(1).join(' ') || 'Swali lako';
    const ans = ['Ndiyo ✅', 'Hapana ❌', 'Labda 🤔', 'Bila shaka 🎯', 'Jaribu tena 🔄', 'Usiulize tena 🤫', 'Hakika 💯', 'Sijui 🤷'];
    return reply(`🎱 *Q:* ${q}\n*A:* ${ans[Math.floor(Math.random() * ans.length)]}`);
});

// ===== FUN: COMPLIMENT =====
cmd({ pattern: "compliment", desc: "Compliment someone", category: "fun", filename: __filename },
async (conn, m, mek, { from, reply }) => {
    const who = m.mentionedJid?.[0] || m.quoted?.sender || m.sender;
    const list = ['Una tabasamu zuri 😊', 'Wewe ni mtu wa heshima 🎩', 'Akili yako ni kali 🧠', 'Una moyo wa dhahabu 💛', 'Wewe ni msanii 🎨', 'Una nidhamu 🔥'];
    return reply(`💬 @${who.split('@')[0]}, ${list[Math.floor(Math.random() * list.length)]}`, { mentions: [who] });
});

// ===== FUN: SHIP =====
cmd({ pattern: "ship", desc: "Ship two names", category: "fun", filename: __filename },
async (conn, m, mek, { from, reply }) => {
    const names = (m.body || '').trim().split(/\s+/).slice(1);
    if (names.length < 2) return reply("Usage: .ship Jina1 Jina2");
    const pct = Math.floor(Math.random() * 101);
    let bar = '';
    for (let i = 0; i < 10; i++) bar += i < pct / 10 ? '❤️' : '🖤';
    return reply(`💘 *${names[0]}* ❤️ *${names[1]}*\n${bar} ${pct}%`);
});

// ===== FUN: TRUTH =====
cmd({ pattern: "truth2", desc: "Truth question", category: "fun", filename: __filename },
async (conn, m, mek, { from, reply }) => {
    const q = ['Uliwahi kudanganya nani?', 'Kitu unachokihofia zaidi?', 'Nani unayempenda kwenye group?', 'Umevunja moyo wa nani?'];
    return reply(`🗣️ *TRUTH:* ${q[Math.floor(Math.random() * q.length)]}`);
});

// ===== FUN: DARE =====
cmd({ pattern: "dare2", desc: "Dare challenge", category: "fun", filename: __filename },
async (conn, m, mek, { from, reply }) => {
    const q = ['Tuma voice note ukimwimbia mtu.', 'Badilisha picha ya profaili kwa saa 1.', 'Andika mapenzi kwa mtu wa kwanza contacts.'];
    return reply(`🔥 *DARE:* ${q[Math.floor(Math.random() * q.length)]}`);
});

// ===== FUN: FLIP =====
cmd({ pattern: "flip", desc: "Flip a coin", category: "fun", filename: __filename },
async (conn, m, mek, { from, reply }) => {
    return reply(Math.random() < 0.5 ? '🪙 *HEADS*' : '🪙 *TAILS*');
});

// ===== FUN: ROLL =====
cmd({ pattern: "roll", desc: "Roll a dice", category: "fun", filename: __filename },
async (conn, m, mek, { from, reply }) => {
    const n = Math.floor(Math.random() * 6) + 1;
    return reply(`🎲 *Dice:* ${n}`);
});

// ===== UTILITY: TIME =====
cmd({ pattern: "time", desc: "Current time", category: "utility", filename: __filename },
async (conn, m, mek, { from, reply }) => {
    return reply(`🕒 *Sasa:* ${new Date().toLocaleString('en-GB', { timeZone: 'Africa/Dar_es_Salaam' })}`);
});

// ===== UTILITY: DATE =====
cmd({ pattern: "date", desc: "Current date", category: "utility", filename: __filename },
async (conn, m, mek, { from, reply }) => {
    return reply(`📅 *Leo:* ${new Date().toLocaleDateString('en-GB', { timeZone: 'Africa/Dar_es_Salaam' })}`);
});

// ===== UTILITY: BINARY =====
cmd({ pattern: "binary", desc: "Text to binary", category: "utility", filename: __filename },
async (conn, m, mek, { from, reply }) => {
    const text = (m.body || '').trim().split(/\s+/).slice(1).join(' ');
    if (!text) return reply("Usage: .binary hello");
    return reply("🔢 " + text.split('').map(c => c.charCodeAt(0).toString(2).padStart(8, '0')).join(' '));
});

// ===== ISLAMIC: AYAH =====
cmd({ pattern: "ayah", desc: "Quran verse", category: "islamic", filename: __filename },
async (conn, m, mek, { from, reply }) => {
    try {
        const { data } = await axios.get('https://api.alquran.cloud/v1/ayah/random/editions/quran-uthmani,en.asad', { timeout: 10000 });
        if (!data.data || data.data.length < 2) return reply("❌ Ayah lookup failed.");
        const ar = data.data[0], en = data.data[1];
        return reply(`📖 *${ar.surah.englishName} (${ar.surah.number}:${ar.numberInSurah})*\n\n${ar.text}\n\n_${en.text}_`);
    } catch (e) { return reply("❌ Ayah failed."); }
});

// ===== ISLAMIC: HADITH =====
cmd({ pattern: "hadith", desc: "Random hadith", category: "islamic", filename: __filename },
async (conn, m, mek, { from, reply }) => {
    try {
        const { data } = await axios.get('https://random-hadith-generator.vercel.app/bukhari/', { timeout: 10000 });
        const h = data.data;
        if (!h) return reply("❌ Hadith lookup failed.");
        return reply(`📜 *Hadith (Bukhari #${h.hadith_no})*\n\n_${h.hadith_english}_`);
    } catch (e) { return reply("❌ Hadith failed."); }
});

// ===== SEARCH: GOOGLE =====
cmd({ pattern: "google", desc: "Google search link", category: "search", filename: __filename },
async (conn, m, mek, { from, reply }) => {
    const q = (m.body || '').trim().split(/\s+/).slice(1).join(' ');
    if (!q) return reply("Usage: .google habari za leo");
    return reply(`🔍 *Google:* https://www.google.com/search?q=${encodeURIComponent(q)}`);
});
