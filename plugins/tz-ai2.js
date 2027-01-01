const { cmd } = require('../command');
const axios = require('axios');

// ===== GPT =====
cmd({ pattern: "gpt", desc: "Ask GPT", category: "ai", filename: __filename },
async (conn, m, mek, { from, reply }) => {
    const q = (m.body || '').trim().split(/\s+/).slice(1).join(' ');
    if (!q) return reply("Usage: .gpt swali lako");
    await reply("🤖 GPT inafikiri...");
    try {
        const { data } = await axios.post(process.env.AI_API_URL || 'https://api.openai.com/v1/chat/completions', {
            model: process.env.AI_MODEL || 'gpt-4o-mini',
            messages: [{ role: 'user', content: q }],
            max_tokens: 500
        }, { headers: { Authorization: 'Bearer ' + (process.env.AI_API_KEY || '') }, timeout: 20000 });
        const text = data.choices?.[0]?.message?.content || 'No response';
        return reply("💬 *GPT:*\n" + text);
    } catch (e) { return reply("❌ AI error: " + (e.response?.data?.error?.message || e.message)); }
});

// ===== GEMINI =====
cmd({ pattern: "gemini", desc: "Ask Gemini", category: "ai", filename: __filename },
async (conn, m, mek, { from, reply }) => {
    const q = (m.body || '').trim().split(/\s+/).slice(1).join(' ');
    if (!q) return reply("Usage: .gemini swali lako");
    await reply("🌟 Gemini inafikiri...");
    try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GEMINI_API_KEY || ''}`;
        const { data } = await axios.post(url, { contents: [{ parts: [{ text: q }] }] }, { timeout: 20000 });
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text || 'No response';
        return reply("💬 *Gemini:*\n" + text);
    } catch (e) { return reply("❌ Gemini error: " + (e.response?.data?.error?.message || e.message)); }
});

// ===== DEEPSEEK =====
cmd({ pattern: "deepseek", desc: "Ask DeepSeek", category: "ai", filename: __filename },
async (conn, m, mek, { from, reply }) => {
    const q = (m.body || '').trim().split(/\s+/).slice(1).join(' ');
    if (!q) return reply("Usage: .deepseek swali lako");
    await reply("🔍 DeepSeek inafikiri...");
    try {
        const { data } = await axios.post('https://api.deepseek.com/v1/chat/completions', {
            model: 'deepseek-chat',
            messages: [{ role: 'user', content: q }]
        }, { headers: { Authorization: 'Bearer ' + (process.env.DEEPSEEK_API_KEY || '') }, timeout: 20000 });
        const text = data.choices?.[0]?.message?.content || 'No response';
        return reply("💬 *DeepSeek:*\n" + text);
    } catch (e) { return reply("❌ DeepSeek error: " + (e.response?.data?.error?.message || e.message)); }
});

// ===== COPILOT =====
cmd({ pattern: "copilot", desc: "Ask Copilot", category: "ai", filename: __filename },
async (conn, m, mek, { from, reply }) => {
    const q = (m.body || '').trim().split(/\s+/).slice(1).join(' ');
    if (!q) return reply("Usage: .copilot swali lako");
    await reply("🤖 Copilot inafikiri...");
    try {
        const { data } = await axios.post('https://api.githubcopilot.com/chat/completions', {
            model: 'gpt-4o',
            messages: [{ role: 'user', content: q }]
        }, { headers: { Authorization: 'Bearer ' + (process.env.COPILOT_API_KEY || '') }, timeout: 20000 });
        const text = data.choices?.[0]?.message?.content || 'No response';
        return reply("💬 *Copilot:*\n" + text);
    } catch (e) { return reply("❌ Copilot error: " + (e.response?.data?.error?.message || e.message)); }
});

// ===== AI SONG (lyrics) =====
cmd({ pattern: "aisong", desc: "Generate song lyrics", category: "ai", filename: __filename },
async (conn, m, mek, { from, reply }) => {
    const q = (m.body || '').trim().split(/\s+/).slice(1).join(' ');
    if (!q) return reply("Usage: .aisong mapenzi");
    await reply("🎵 Inatengeneza nyimbo...");
    try {
        const { data } = await axios.post(process.env.AI_API_URL || 'https://api.openai.com/v1/chat/completions', {
            model: process.env.AI_MODEL || 'gpt-4o-mini',
            messages: [{ role: 'user', content: `Write a short song lyrics about: ${q}` }]
        }, { headers: { Authorization: 'Bearer ' + (process.env.AI_API_KEY || '') }, timeout: 20000 });
        const text = data.choices?.[0]?.message?.content || 'No response';
        return reply("🎵 *Song:*\n" + text);
    } catch (e) { return reply("❌ AI error: " + e.message); }
});
