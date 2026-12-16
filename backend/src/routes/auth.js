const router = require('express').Router();
const db = require('../db');
const { cookies, setCookie, createSession, loadUser, sha256, rand } = require('../auth');

const { GOOGLE_CLIENT_ID: CID, GOOGLE_CLIENT_SECRET: SECRET, GOOGLE_REDIRECT_URI: REDIRECT } = process.env;
const site = () => process.env.SITE_URL || 'http://localhost:3000';
// only same-site paths, so ?next= cannot become an open redirect
// reason codes are safe to show to the user; the detail only goes to the server log
const fail = (res, reason, detail) => { console.error('[auth] login failed:', reason, detail || ''); res.redirect(`${site()}/?login=error&reason=${reason}`); };
const safeNext = (n) => (typeof n === 'string' && /^\/(?!\/|\\)/.test(n) ? n : '/');

router.get('/google', (req, res) => {
  if (!CID || !SECRET || !REDIRECT) return res.status(503).json({ error: 'Google login is not configured' });
  const state = rand(16), nonce = rand(16);
  setCookie(res, 'g_oauth', `${state}.${nonce}.${safeNext(req.query.next)}`, 600);
  const q = new URLSearchParams({ client_id: CID, redirect_uri: REDIRECT, response_type: 'code', scope: 'openid email profile', state, nonce, prompt: 'select_account' });
  res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${q}`);
});

router.get('/google/callback', async (req, res, next) => {
  try {
    const [state, nonce, ...rest] = (cookies(req).g_oauth || '').split('.');
    const back = safeNext(rest.join('.'));
    setCookie(res, 'g_oauth', '', 0);
    if (!state) return fail(res, 'no_cookie', 'g_oauth cookie missing: browser host differs from SITE_URL, or cookies blocked');
    if (state !== req.query.state || !req.query.code) return fail(res, 'bad_state', req.query.error || '');

    // ID token comes straight from Google's token endpoint over TLS, so no signature check is needed (OIDC Core 3.1.3.7)
    const tr = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ code: req.query.code, client_id: CID, client_secret: SECRET, redirect_uri: REDIRECT, grant_type: 'authorization_code' }),
    });
    if (!tr.ok) return fail(res, 'token', await tr.text());
    const { id_token } = await tr.json();
    const c = JSON.parse(Buffer.from(String(id_token).split('.')[1], 'base64url').toString());
    const okIss = c.iss === 'https://accounts.google.com' || c.iss === 'accounts.google.com';
    if (!okIss || c.aud !== CID || c.exp * 1000 < Date.now() || c.nonce !== nonce || !c.email_verified) return fail(res, 'claims', JSON.stringify({ okIss, aud: c.aud === CID, nonce: c.nonce === nonce, verified: c.email_verified }));

    await db.execute(
      `INSERT INTO users (google_sub, email, name, picture) VALUES (?,?,?,?)
       ON DUPLICATE KEY UPDATE email=VALUES(email), picture=VALUES(picture), last_login_at=NOW()`,
      [c.sub, c.email, c.name || '', c.picture || '']
    );
    const [[u]] = await db.query('SELECT id FROM users WHERE google_sub = ?', [c.sub]);
    await createSession(res, u.id);
    res.redirect(`${site()}${back}`);
  } catch (e) { fail(res, 'server', e.stack); }
});

// ---- GitHub OAuth ----
const { GITHUB_CLIENT_ID: GID, GITHUB_CLIENT_SECRET: GSECRET } = process.env;
router.get('/github', (req, res) => {
  if (!GID || !GSECRET) return res.status(503).json({ error: 'GitHub login is not configured' });
  const state = rand(16);
  setCookie(res, 'gh_oauth', `${state}.${safeNext(req.query.next)}`, 600);
  const q = new URLSearchParams({ client_id: GID, scope: 'read:user user:email', state });
  res.redirect(`https://github.com/login/oauth/authorize?${q}`);
});

router.get('/github/callback', async (req, res) => {
  try {
    const [state, ...rest] = (cookies(req).gh_oauth || '').split('.');
    const back = safeNext(rest.join('.'));
    setCookie(res, 'gh_oauth', '', 0);
    if (!state) return fail(res, 'no_cookie', 'gh_oauth cookie missing');
    if (state !== req.query.state || !req.query.code) return fail(res, 'bad_state', req.query.error || '');
    const tr = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ client_id: GID, client_secret: GSECRET, code: req.query.code }),
    });
    const { access_token } = await tr.json();
    if (!access_token) return fail(res, 'token');
    const h = { Authorization: `Bearer ${access_token}`, Accept: 'application/vnd.github+json', 'User-Agent': 'tuanitz-blog' };
    const gh = await (await fetch('https://api.github.com/user', { headers: h })).json();
    const emails = await (await fetch('https://api.github.com/user/emails', { headers: h })).json();
    // only a verified primary email is trusted (it can decide admin rights)
    const email = Array.isArray(emails) && emails.find((e) => e.primary && e.verified)?.email;
    if (!gh.id || !email) return fail(res, 'claims', 'no verified primary email');
    await db.execute(
      `INSERT INTO users (github_id, email, name, picture) VALUES (?,?,?,?)
       ON DUPLICATE KEY UPDATE email=VALUES(email), picture=VALUES(picture), last_login_at=NOW()`,
      [String(gh.id), email, gh.name || gh.login || '', gh.avatar_url || '']
    );
    const [[u]] = await db.query('SELECT id FROM users WHERE github_id = ?', [String(gh.id)]);
    await createSession(res, u.id);
    res.redirect(`${site()}${back}`);
  } catch (e) { fail(res, 'server', e.stack); }
});

// ---- email + password (scrypt) ----
const crypto = require('crypto');
const scrypt = (pw, salt) => new Promise((ok, no) => crypto.scrypt(pw, salt, 64, (e, k) => (e ? no(e) : ok(k))));
const hashPw = async (pw) => { const salt = crypto.randomBytes(16); return `${salt.toString('hex')}:${(await scrypt(pw, salt)).toString('hex')}`; };
const checkPw = async (pw, stored) => {
  const [salt, key] = String(stored).split(':');
  if (!key) return false;
  return crypto.timingSafeEqual(await scrypt(pw, Buffer.from(salt, 'hex')), Buffer.from(key, 'hex'));
};
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// shortcut: no rate limit on login/register, add express-rate-limit before opening to heavy traffic
router.post('/register', async (req, res, next) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase(), pw = String(req.body?.password || ''), name = String(req.body?.name || '').trim().slice(0, 60);
    if (!name || !EMAIL.test(email) || email.length > 255) return res.status(400).json({ error: 'Nhập tên và email hợp lệ' });
    if (pw.length < 8 || pw.length > 200) return res.status(400).json({ error: 'Mật khẩu cần từ 8 ký tự' });
    const [[dup]] = await db.query('SELECT id FROM users WHERE email = ? LIMIT 1', [email]);
    if (dup) return res.status(409).json({ error: 'Email này đã có tài khoản, hãy đăng nhập' });
    const [r] = await db.execute('INSERT INTO users (email, name, password_hash) VALUES (?,?,?)', [email, name, await hashPw(pw)]);
    await createSession(res, r.insertId);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

router.post('/login', async (req, res, next) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase(), pw = String(req.body?.password || '');
    const [[u]] = await db.query('SELECT id, password_hash FROM users WHERE email = ? AND password_hash IS NOT NULL LIMIT 1', [email]);
    if (!u || !(await checkPw(pw, u.password_hash))) return res.status(401).json({ error: 'Sai email hoặc mật khẩu' });
    await db.execute('UPDATE users SET last_login_at = NOW() WHERE id = ?', [u.id]);
    await createSession(res, u.id);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

router.get('/me', loadUser, (req, res) => res.json({ user: req.user }));

router.post('/logout', async (req, res, next) => {
  try {
    const t = cookies(req).sid;
    if (t) await db.execute('DELETE FROM sessions WHERE id = ?', [sha256(t)]);
    setCookie(res, 'sid', '', 0);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

module.exports = router;
