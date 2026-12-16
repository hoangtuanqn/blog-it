const crypto = require('crypto');
const db = require('./db');

const SESSION_DAYS = 30;
const secure = () => (process.env.SITE_URL || '').startsWith('https://');
const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');
const rand = (n = 32) => crypto.randomBytes(n).toString('base64url');

function cookies(req) {
  const out = {};
  for (const part of (req.headers.cookie || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}

function setCookie(res, name, value, maxAgeSec) {
  const flags = ['Path=/', 'HttpOnly', 'SameSite=Lax', `Max-Age=${maxAgeSec}`];
  if (secure()) flags.push('Secure');
  res.append('Set-Cookie', `${name}=${encodeURIComponent(value)}; ${flags.join('; ')}`);
}

const isAdmin = (email) => (process.env.ADMIN_EMAILS || '').toLowerCase().split(',').map((s) => s.trim()).filter(Boolean).includes(String(email).toLowerCase());

async function createSession(res, userId) {
  const token = rand();
  await db.execute('INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL ? DAY))', [sha256(token), userId, SESSION_DAYS]);
  setCookie(res, 'sid', token, SESSION_DAYS * 86400);
}

// sets req.user (or null); never rejects, routes decide with requireUser
async function loadUser(req, res, next) {
  req.user = null;
  const token = cookies(req).sid;
  if (token) {
    const [rows] = await db.execute(
      'SELECT u.id, u.email, u.name, u.picture, (u.google_sub IS NOT NULL OR u.github_id IS NOT NULL OR u.email_verified_at IS NOT NULL) AS verified FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.id = ? AND s.expires_at > NOW()',
      [sha256(token)]
    );
    if (rows[0]) req.user = { ...rows[0], isAdmin: !!rows[0].verified && isAdmin(rows[0].email) };
  }
  next();
}

const requireUser = (req, res, next) => (req.user ? next() : res.status(401).json({ error: 'Login required' }));
const requireAdmin = (req, res, next) => (req.user?.isAdmin ? next() : res.status(403).json({ error: 'Forbidden' }));

module.exports = { cookies, setCookie, createSession, loadUser, requireUser, requireAdmin, sha256, rand };
