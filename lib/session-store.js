const { getDb } = require('./db');
const crypto = require('crypto');

const COLLECTION = 'session_ids';
const LOGS = 'session_logs';

function generateId() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = '';
  for (let i = 0; i < 8; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return 'SILVER~' + s;
}

async function getCollection() {
  const db = getDb();
  if (!db) throw new Error('DB not initialized');
  return db.collection(COLLECTION);
}

async function getLogsCollection() {
  const db = getDb();
  if (!db) throw new Error('DB not initialized');
  return db.collection(LOGS);
}

async function logEvent(type, data) {
  try {
    const col = await getLogsCollection();
    await col.insertOne({ type, ...data, createdAt: new Date() });
  } catch (e) {}
}

async function createSessionId(number, days = 30) {
  const col = await getCollection();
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
    number: String(number).replace(/[^0-9]/g, ''),
    createdAt: now,
    expiresAt,
    status: 'active',
    mode: 'private'
  };
  await col.insertOne(doc);
  await logEvent('session_created', { sessionId, number: doc.number, expiresAt });
  return doc;
}

async function getSession(sessionId) {
  const col = await getCollection();
  return col.findOne({ sessionId });
}

async function getSessionByNumber(number) {
  const col = await getCollection();
  return col.findOne({ number: String(number).replace(/[^0-9]/g, '') });
}

async function listSessions() {
  const col = await getCollection();
  return col.find({}).sort({ createdAt: -1 }).toArray();
}

async function extendSession(sessionId, days) {
  const col = await getCollection();
  const s = await col.findOne({ sessionId });
  if (!s) throw new Error('Session not found');
  const base = s.expiresAt && new Date(s.expiresAt) > new Date() ? new Date(s.expiresAt) : new Date();
  const newExpiry = new Date(base.getTime() + days * 24 * 60 * 60 * 1000);
  await col.updateOne({ sessionId }, { $set: { expiresAt: newExpiry, status: 'active' } });
  await logEvent('session_extended', { sessionId, days, newExpiry });
  return { ...s, expiresAt: newExpiry, status: 'active' };
}

async function terminateSession(sessionId) {
  const col = await getCollection();
  const s = await col.findOne({ sessionId });
  if (!s) throw new Error('Session not found');
  await col.updateOne({ sessionId }, { $set: { status: 'terminated', terminatedAt: new Date() } });
  await logEvent('session_terminated', { sessionId, number: s.number });
  return { ...s, status: 'terminated' };
}

async function updateMode(sessionId, mode) {
  const col = await getCollection();
  await col.updateOne({ sessionId }, { $set: { mode } });
  await logEvent('session_mode_changed', { sessionId, mode });
}

function isExpired(session) {
  return session.expiresAt && new Date(session.expiresAt) <= new Date();
}

async function listLogs(limit = 100) {
  const col = await getLogsCollection();
  return col.find({}).sort({ createdAt: -1 }).limit(limit).toArray();
}

module.exports = {
  createSessionId,
  getSession,
  getSessionByNumber,
  listSessions,
  extendSession,
  terminateSession,
  updateMode,
  isExpired,
  listLogs,
  logEvent
};
