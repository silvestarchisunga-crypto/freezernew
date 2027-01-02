// Web layer: pairing page, JSON API (backwards compatible with /code, /status, /active, /ping), admin dashboard.
const express = require('express');
const path = require('path');
const config = require('../config');
const manager = require('./session-manager');
const log = require('./logger').make('web');

const hits = new Map();   // ip -> [timestamps]
function limited(ip, max = 6, windowMs = 10 * 60_000) {
    const now = Date.now(); const a = (hits.get(ip) || []).filter(t => now - t < windowMs);
    a.push(now); hits.set(ip, a); return a.length > max;
}
setInterval(() => { const now = Date.now(); for (const [k, v] of hits) if (!v.length || now - v[v.length - 1] > 600_000) hits.delete(k); }, 300_000).unref();

function admin(req, res, next) {
    if (!config.ADMIN_TOKEN) return res.status(403).json({ error: 'Admin API disabled. Set ADMIN_TOKEN.' });
    const t = req.get('x-admin-token') || '';
    if (t.length === config.ADMIN_TOKEN.length && require('crypto').timingSafeEqual(Buffer.from(t), Buffer.from(config.ADMIN_TOKEN))) return next();
    res.status(401).json({ error: 'Unauthorized' });
}

function create({ isReady = () => true } = {}) {
    const app = express();
    app.set('trust proxy', 1);
    app.use(express.json({ limit: '50kb' }));
    app.use(express.static(path.join(__dirname, '..', 'public')));

    app.get('/health', async (req, res) => {
        const dbs = require('./db');
        res.json({ ok: true, ready: isReady(), db: dbs.kind() ? ((await dbs.ping()) ? 'up' : (dbs.enabled() ? 'down' : 'connecting')) : 'files', ...manager.summary() });
    });
    app.get('/ping', (req, res) => res.json({ pong: true, ts: Date.now() }));

    async function pairHandler(req, res) {
        if (!isReady()) return res.status(503).json({ error: 'Server is starting, try again in a few seconds.' });
        if (config.PUBLIC_PAIRING !== 'true' && !(config.ADMIN_TOKEN && req.get('x-admin-token') === config.ADMIN_TOKEN))
            return res.status(403).json({ error: 'Public pairing is disabled on this server.' });
        if (limited(req.ip)) return res.status(429).json({ error: 'Too many attempts, wait a few minutes.' });
        const number = (req.body?.number || req.query.number || '').toString().replace(/[^0-9]/g, '');
        if (!number) return res.status(400).json({ error: 'number required' });
        try {
            const r = await manager.pair(number);
            res.json(r.code ? { status: 'new_pairing', code: r.code } : { status: r.status });
        } catch (e) { res.status(400).json({ error: e.message }); }
    }
    app.post('/api/pair', pairHandler);
    app.get('/code', pairHandler);                     // old route kept for existing pair pages / .pair command

    app.get('/status', (req, res) => {
        const n = (req.query.number || '').toString().replace(/[^0-9]/g, '');
        if (!n) return res.json({ totalActive: manager.connected().length, connections: manager.connected().map(s => ({ number: s.number.slice(0, -4) + '****', uptime: s.info().uptime })) });
        const s = manager.get(n);
        res.json({ isConnected: s?.status === 'open', status: s?.status || 'none' });
    });
    app.get('/active', (req, res) => res.json({ count: manager.connected().length }));

    // ---- admin ----
    app.get('/api/sessions', admin, (req, res) => res.json({ summary: manager.summary(), sessions: manager.list().map(s => s.info()) }));
    app.post('/api/sessions/:n/restart', admin, async (req, res) => { try { await manager.start(req.params.n, { force: true }); res.json({ ok: true }); } catch (e) { res.status(400).json({ error: e.message }); } });
    app.post('/api/sessions/:n/stop', admin, async (req, res) => res.json({ ok: await manager.stop(req.params.n) }));
    app.delete('/api/sessions/:n', admin, async (req, res) => res.json({ ok: await manager.logout(req.params.n) }));
    app.post('/api/connect-all', admin, (req, res) => { manager.restoreAll().catch(() => {}); res.json({ ok: true }); });
    app.get('/api/plugins', admin, (req, res) => { const l = require('./plugin-loader'); res.json({ commands: l.list().length, failed: l.failed, duplicates: l.duplicates }); });
    app.post('/api/plugins/reload', admin, (req, res) => res.json(require('./plugin-loader').reload()));

    // ================= ===============
    // ================= SILVER SESSION ID + DEPLOY =================
const sessionStore = require("./session-store");

function authAdmin(req, res) {
  const token = req.headers["x-admin-token"] || req.query.token;
  const expected = process.env.ADMIN_TOKEN || "Silver@279500";
  if (token !== expected) {
    res.status(401).json({ error: "Unauthorized" });
    return false;
  }
  return true;
}

app.post("/api/session/create", async (req, res) => {
  try {
    const { number, days } = req.body || {};
    if (!number) return res.status(400).json({ error: "number required" });
    const existing = await sessionStore.getSessionByNumber(number);
    if (existing && !sessionStore.isExpired(existing) && existing.status === "active") {
      return res.json({ ok: true, session: existing, reused: true });
    }
    const session = await sessionStore.createSessionId(number, days || 30);
    res.json({ ok: true, session });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post("/api/session/deploy", async (req, res) => {
  try {
    const { sessionId } = req.body || {};
    if (!sessionId) return res.status(400).json({ error: "sessionId required" });
    const session = await sessionStore.getSession(sessionId);
    if (!session) return res.status(404).json({ error: "Session not found" });
    if (sessionStore.isExpired(session)) {
      await sessionStore.logEvent("deploy_expired", { sessionId, number: session.number });
      return res.status(403).json({ error: "Session expired" });
    }
    if (session.status !== "active") {
      return res.status(403).json({ error: "Session not active: " + session.status });
    }
    const manager = req.app.locals.manager || require("./session-manager");
    let started = false;
    try {
      if (manager.get) {
        const existing = manager.get(session.number);
        if (existing && existing.status === "open") started = true;
      }
      if (!started && manager.start) {
        await manager.start(session.number, { sessionId });
        started = true;
      }
    } catch (e) {
      return res.status(500).json({ error: "Deploy failed: " + e.message });
    }
    await sessionStore.logEvent("deploy", { sessionId, number: session.number, started });
    res.json({ ok: true, sessionId, number: session.number, started });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get("/api/admin/sessions", async (req, res) => {
  if (!authAdmin(req, res)) return;
  try {
    const sessions = await sessionStore.listSessions();
    const manager = req.app.locals.manager;
    const online = [];
    if (manager && manager.sessions) {
      for (const [num, sess] of manager.sessions.entries()) {
        if (sess.status === "open") online.push(num);
      }
    }
    const enriched = sessions.map(s => ({
      ...s,
      online: online.includes(s.number),
      expired: sessionStore.isExpired(s)
    }));
    res.json({ ok: true, sessions: enriched, onlineCount: online.length });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post("/api/admin/session/extend", async (req, res) => {
  if (!authAdmin(req, res)) return;
  try {
    const { sessionId, days } = req.body || {};
    if (!sessionId || !days) return res.status(400).json({ error: "sessionId and days required" });
    const session = await sessionStore.extendSession(sessionId, Number(days));
    res.json({ ok: true, session });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post("/api/admin/session/terminate", async (req, res) => {
  if (!authAdmin(req, res)) return;
  try {
    const { sessionId } = req.body || {};
    if (!sessionId) return res.status(400).json({ error: "sessionId required" });
    const session = await sessionStore.terminateSession(sessionId);
    const manager = req.app.locals.manager;
    if (manager && manager.stop) {
      try { await manager.stop(session.number); } catch (e) {}
    }
    res.json({ ok: true, session });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post("/api/admin/session/mode", async (req, res) => {
  if (!authAdmin(req, res)) return;
  try {
    const { sessionId, mode } = req.body || {};
    if (!sessionId || !mode) return res.status(400).json({ error: "sessionId and mode required" });
    await sessionStore.updateMode(sessionId, mode);
    res.json({ ok: true, sessionId, mode });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get("/api/admin/logs", async (req, res) => {
  if (!authAdmin(req, res)) return;
  try {
    const logs = await sessionStore.listLogs(Number(req.query.limit || 100));
    res.json({ ok: true, logs });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});
// ================= END SILVER SESSION ID ==

    
    // ================= SILVER SESSION & ADMIN API =================
    const sessionStore = require('./session-store');
    const path = require('path');

    function authAdmin(req, res) {
      const token = req.headers['x-admin-token'] || req.query.token || (req.body && req.body.token);
      const expected = process.env.ADMIN_TOKEN || 'Silver@279500';
      if (token !== expected) {
        res.status(401).json({ error: 'Unauthorized' });
        return false;
      }
      return true;
    }

    // Standalone Admin Dashboard Page
    app.get('/admin', (req, res) => {
      res.sendFile(path.join(__dirname, '..', 'public', 'admin.html'));
    });

    app.post('/api/admin/login', (req, res) => {
      const { token } = req.body || {};
      const expected = process.env.ADMIN_TOKEN || 'Silver@279500';
      if (token !== expected) return res.status(401).json({ error: 'Invalid token' });
      res.json({ ok: true });
    });

    app.get('/api/admin/stats', async (req, res) => {
      if (!authAdmin(req, res)) return;
      try {
        const stats = await sessionStore.getStats(manager);
        res.json({ ok: true, stats });
      } catch (e) { res.status(500).json({ error: e.message }); }
    });

    app.get('/api/admin/sessions', async (req, res) => {
      if (!authAdmin(req, res)) return;
      try {
        const sessions = await sessionStore.listSessions(manager);
        const onlineCount = sessions.filter(x => x.online && !x.expired).length;
        res.json({ ok: true, sessions, onlineCount });
      } catch (e) { res.status(500).json({ error: e.message }); }
    });

    app.post('/api/admin/session/extend', async (req, res) => {
      if (!authAdmin(req, res)) return;
      try {
        const { sessionId, days } = req.body || {};
        if (!sessionId || !days) return res.status(400).json({ error: 'sessionId and days required' });
        const session = await sessionStore.extendSession(sessionId, Number(days));
        res.json({ ok: true, session });
      } catch (e) { res.status(500).json({ error: e.message }); }
    });

    app.post('/api/admin/session/terminate', async (req, res) => {
      if (!authAdmin(req, res)) return;
      try {
        const { sessionId } = req.body || {};
        if (!sessionId) return res.status(400).json({ error: 'sessionId required' });
        const session = await sessionStore.terminateSession(sessionId);
        try { await manager.logout(session.number); } catch (e) {}
        res.json({ ok: true, session });
      } catch (e) { res.status(500).json({ error: e.message }); }
    });

    app.post('/api/admin/session/reconnect', async (req, res) => {
      if (!authAdmin(req, res)) return;
      try {
        const { sessionId } = req.body || {};
        const session = await sessionStore.getSession(sessionId);
        if (!session) return res.status(404).json({ error: 'Session not found' });
        await manager.start(session.number, { force: true });
        await sessionStore.logEvent('reconnected', { sessionId, number: session.number });
        res.json({ ok: true });
      } catch (e) { res.status(500).json({ error: e.message }); }
    });

    app.delete('/api/admin/session/:sessionId', async (req, res) => {
      if (!authAdmin(req, res)) return;
      try {
        const session = await sessionStore.getSession(req.params.sessionId);
        if (session) { try { await manager.logout(session.number); } catch (e) {} }
        await sessionStore.deleteSession(req.params.sessionId);
        res.json({ ok: true });
      } catch (e) { res.status(500).json({ error: e.message }); }
    });

    app.get('/api/admin/logs', async (req, res) => {
      if (!authAdmin(req, res)) return;
      try {
        const logs = await sessionStore.listLogs(Number(req.query.limit || 50));
        res.json({ ok: true, logs });
      } catch (e) { res.status(500).json({ error: e.message }); }
    });

    app.post('/api/admin/broadcast', async (req, res) => {
      if (!authAdmin(req, res)) return;
      try {
        const { text } = req.body || {};
        if (!text) return res.status(400).json({ error: 'text required' });
        let sent = 0;
        for (const sess of manager.connected()) {
          try { await sess.sock.sendMessage(sess.sock.decodeJid(sess.sock.user.id), { text: '📢 *BROADCAST*\n\n' + text }); sent++; } catch (e) {}
        }
        await sessionStore.logEvent('broadcast', { sent, text });
        res.json({ ok: true, sent });
      } catch (e) { res.status(500).json({ error: e.message }); }
    });

    app.post('/api/session/create', async (req, res) => {
      try {
        const { number, days } = req.body || {};
        if (!number) return res.status(400).json({ error: 'number required' });
        const session = await sessionStore.createSessionId(number, days || 30);
        res.json({ ok: true, session });
      } catch (e) { res.status(500).json({ error: e.message }); }
    });

    app.get('/api/session/by-number/:number', async (req, res) => {
      try {
        const session = await sessionStore.getSessionByNumber(req.params.number);
        res.json({ ok: true, session: session || null });
      } catch (e) { res.status(500).json({ error: e.message }); }
    });

    app.post('/api/session/deploy', async (req, res) => {
      try {
        const { sessionId } = req.body || {};
        if (!sessionId) return res.status(400).json({ error: 'sessionId required' });
        const session = await sessionStore.getSession(sessionId);
        if (!session) return res.status(404).json({ error: 'Session ID not found' });
        if (session.status === 'terminated') return res.status(403).json({ error: 'Session terminated' });
        if (session.expiresAt && new Date(session.expiresAt) <= new Date()) return res.status(403).json({ error: 'Session expired' });
        await manager.start(session.number, { force: true });
        await sessionStore.touch(session.number);
        await sessionStore.logEvent('deployed', { sessionId, number: session.number });
        res.json({ ok: true, sessionId, number: session.number, started: true });
      } catch (e) { res.status(500).json({ error: 'Deploy failed: ' + e.message }); }
    });

    app.get('/api/session/status/:sessionId', async (req, res) => {
      try {
        const session = await sessionStore.getSession(req.params.sessionId);
        if (!session) return res.status(404).json({ error: 'Not found' });
        const live = manager.get(session.number);
        const online = !!(live && live.status === 'open');
        res.json({ ok: true, online, number: session.number, expiresAt: session.expiresAt });
      } catch (e) { res.status(500).json({ error: e.message }); }
    });
    // ================= END SILVER SESSION & ADMIN API =================


    app.use((req, res) => res.status(404).json({ error: 'Not found' }));
    app.use((err, req, res, next) => { log.error(err); res.status(500).json({ error: 'Internal error' }); });
    

  return app;
}



module.exports = { create };
