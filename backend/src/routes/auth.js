const router = require('express').Router();
const db = require('../db');
const { cookies, setCookie, createSession, loadUser, sha256, rand } = require('../auth');

const { GOOGLE_CLIENT_ID: CID, GOOGLE_CLIENT_SECRET: SECRET, GOOGLE_REDIRECT_URI: REDIRECT } = process.env;
const site = () => process.env.SITE_URL || 'http://localhost:3000';
// only same-site paths, so ?next= cannot become an open redirect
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
    if (!state || state !== req.query.state || !req.query.code) return res.redirect(`${site()}/?login=error`);

    // ID token comes straight from Google's token endpoint over TLS, so no signature check is needed (OIDC Core 3.1.3.7)
    const tr = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ code: req.query.code, client_id: CID, client_secret: SECRET, redirect_uri: REDIRECT, grant_type: 'authorization_code' }),
    });
    if (!tr.ok) return res.redirect(`${site()}/?login=error`);
    const { id_token } = await tr.json();
    const c = JSON.parse(Buffer.from(String(id_token).split('.')[1], 'base64url').toString());
    const okIss = c.iss === 'https://accounts.google.com' || c.iss === 'accounts.google.com';
    if (!okIss || c.aud !== CID || c.exp * 1000 < Date.now() || c.nonce !== nonce || !c.email_verified) return res.redirect(`${site()}/?login=error`);

    await db.execute(
      `INSERT INTO users (google_sub, email, name, picture) VALUES (?,?,?,?)
       ON DUPLICATE KEY UPDATE email=VALUES(email), name=VALUES(name), picture=VALUES(picture), last_login_at=NOW()`,
      [c.sub, c.email, c.name || '', c.picture || '']
    );
    const [[u]] = await db.query('SELECT id FROM users WHERE google_sub = ?', [c.sub]);
    await createSession(res, u.id);
    res.redirect(`${site()}${back}`);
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
