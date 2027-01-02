const crypto = require('crypto');

const COLLECTION = 'session_ids';
const LOGS = 'session_logs';
const CMD_STATS = 'command_stats';

function getDbSafe() {
  try {
    const dbMod = require('./db');
    if (dbMod && typeof dbMod.getDb === 'function') {
      const d = dbMod.getDb();
      if (d) return d;
    }
    const mongoose = require('mongoose');
    if (mongoose.connection && mongoose.connection.db) return mongoose.connection.db;
    return null;
  } catch (e) {
    return null;
  }
}

function generateId() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  let s = '';
  for (let i = 0; i < 48; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return 'SILVER~' + s;
}

async function getCollection() {
  const db = getDbSafe();
  if (!db) throw new Error('DB not connected');
  return db.collection(COLLECTION);
}

async function getLogsCollection() {
  const db = getDbSafe();
  if (!db) throw new Error('DB not connected');
  return db.collection(LOGS);
}

async function logEvent(type, data = {}) {
  try {
    const col = await getLogsCollection();
    await col.insertOne({ type, ...data, createdAt: new Date() });
  } catch (e) {}
}

async function createSessionId(number, days = 30) {
  const col = await getCollection();
  const cleanNum = String(number || '').replace(/[^0-9]/g, '');
  const existing = await col.findOne({ number: cleanNum, status: 'active' });
  if (existing && existing.expiresAt && new Date(existing.expiresAt) > new Date()) {
    return existing;
  }
  let sessionId;
  let exists = true;
  while (exists) {
    sessionId = generateId();
    exists = await col.findOne({ sessionId });
  }
  const now = new Date();
  const expiresAt = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
  const doc = {
    sessionId,
    number: cleanNum,
    createdAt: now,
    expiresAt,
    status: 'active',
    mode: 'private',
    lastSeen: now,
    redeployCount: 0
  };
  await col.insertOne(doc);
  await logEvent('paired', { sessionId, number: cleanNum, expiresAt });
  return doc;
}

async function getSession(sessionId) {
  const col = await getCollection();
  return col.findOne({ sessionId: String(sessionId).trim() });
}

async function getSessionByNumber(number) {
  const col = await getCollection();
  return col.findOne({ number: String(number || '').replace(/[^0-9]/g, '') });
}

async function touch(number) {
  try {
    const col = await getCollection();
    await col.updateOne({ number: String(number || '').replace(/[^0-9]/g, '') }, { $set: { lastSeen: new Date() } });
  } catch (e) {}
}

async function logCommand(number, command) {
  try {
    await touch(number);
    const db = getDbSafe();
    if (!db) return;
    const col = db.collection(CMD_STATS);
    await col.updateOne({ command }, { $inc: { count: 1 }, $set: { updatedAt: new Date() } }, { upsert: true });
  } catch (e) {}
}

async function listSessions(manager) {
  const col = await getCollection();
  const sessions = await col.find({}).sort({ createdAt: -1 }).toArray();
  const onlineSet = new Set();
  if (manager && typeof manager.connected === 'function') {
    for (const s of manager.connected()) {
      if (s && s.number) onlineSet.add(String(s.number).replace(/[^0-9]/g, ''));
    }
  } else if (manager && manager.sessions) {
    for (const [num, sess] of manager.sessions.entries()) {
      if (sess && sess.status === 'open') onlineSet.add(String(num).replace(/[^0-9]/g, ''));
    }
  }
  const now = Date.now();
  return sessions.map(s => {
    const online = onlineSet.has(String(s.number));
    const expired = s.status === 'terminated' || (s.expiresAt && new Date(s.expiresAt).getTime() <= now);
    let effectiveStatus = 'offline';
    if (expired) effectiveStatus = 'expired';
    else if (online) effectiveStatus = 'online';
    return {
      ...s,
      online,
      expired,
      effectiveStatus,
      remainingMs: s.expiresAt ? Math.max(0, new Date(s.expiresAt).getTime() - now) : 0
    };
  });
}

async function getStats(manager) {
  const sessions = await listSessions(manager);
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const in3Days = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);

  const total = sessions.length;
  const online = sessions.filter(s => s.online && !s.expired).length;
  const pairedToday = sessions.filter(s => s.createdAt && new Date(s.createdAt) >= startOfToday).length;
  const expiringSoon = sessions.filter(s => !s.expired && s.expiresAt && new Date(s.expiresAt) <= in3Days).length;
  const loggedOut = sessions.filter(s => s.expired || s.status === 'terminated').length;

  // Last 7 days pairings
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    const next = new Date(d.getTime() + 24 * 60 * 60 * 1000);
    const label = d.toLocaleDateString('en-US', { weekday: 'short' });
    const count = sessions.filter(s => s.createdAt && new Date(s.createdAt) >= d && new Date(s.createdAt) < next).length;
    days.push({ label, count });
  }

  // Top commands
  let topCommands = [];
  try {
    const db = getDbSafe();
    if (db) {
      topCommands = await db.collection(CMD_STATS).find({}).sort({ count: -1 }).limit(6).toArray();
    }
  } catch (e) {}

  return { total, online, pairedToday, expiringSoon, loggedOut, weeklyPairings: days, topCommands };
}

async function extendSession(sessionId, days) {
  const col = await getCollection();
  const s = await col.findOne({ sessionId });
  if (!s) throw new Error('Session not found');
  const base = s.expiresAt && new Date(s.expiresAt) > new Date() ? new Date(s.expiresAt) : new Date();
  const newExpiry = new Date(base.getTime() + Number(days) * 24 * 60 * 60 * 1000);
  await col.updateOne({ sessionId }, { $set: { expiresAt: newExpiry, status: 'active' } });
  await logEvent('extended', { sessionId, number: s.number, days: Number(days) });
  return { ...s, expiresAt: newExpiry, status: 'active' };
}

async function terminateSession(sessionId) {
  const col = await getCollection();
  const s = await col.findOne({ sessionId });
  if (!s) throw new Error('Session not found');
  await col.updateOne({ sessionId }, { $set: { status: 'terminated', terminatedAt: new Date() } });
  await logEvent('terminated', { sessionId, number: s.number });
  return { ...s, status: 'terminated' };
}

async function deleteSession(sessionId) {
  const col = await getCollection();
  const s = await col.findOne({ sessionId });
  if (!s) throw new Error('Session not found');
  await col.deleteOne({ sessionId });
  await logEvent('deleted', { sessionId, number: s.number });
  return { ok: true, sessionId };
}

async function updateMode(sessionId, mode) {
  const col = await getCollection();
  await col.updateOne({ sessionId }, { $set: { mode } });
  await logEvent('mode_changed', { sessionId, mode });
}

async function listLogs(limit = 50) {
  const col = await getLogsCollection();
  return col.find({}).sort({ createdAt: -1 }).limit(limit).toArray();
}

module.exports = {
  createSessionId,
  getSession,
  getSessionByNumber,
  listSessions,
  getStats,
  extendSession,
  terminateSession,
  deleteSession,
  updateMode,
  listLogs,
  logEvent,
  touch,
  logCommand,
  getDbSafe
};
