import { Router, type NextFunction, type Request, type Response } from 'express';
import type { ResultSetHeader, RowDataPacket } from 'mysql2';
import crypto from 'crypto';
import db from '../db';
import { cookies, setCookie, createSession, loadUser, sha256, rand } from '../auth';
import * as mail from '../mail';

const router = Router();

// ---- tiny in-memory rate limiter ----
// shortcut: counters live in this process only (reset on restart, not shared across instances); move to Redis if the API ever runs on more than one process.
const hits = new Map<string, number[]>();
const tooMany = (key: string, max: number, windowMs: number) => {
  const now = Date.now(), h = (hits.get(key) || []).filter((t) => now - t < windowMs);
  h.push(now); hits.set(key, h);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < windowMs)) hits.delete(k);
  return h.length > max;
};
// behind nginx/Next the client address is the first x-forwarded-for hop
const ipOf = (req: Request) => (String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.ip || '');
const limited = (res: Response) => res.status(429).json({ error: 'Thử quá nhiều lần, vui lòng đợi vài phút rồi thử lại' });

// one-time email links (verify 24h, reset 1h); only the sha256 is stored, one live token per kind per user
async function newToken(userId: number, kind: string, hours: number) {
  const t = rand();
  await db.execute('DELETE FROM auth_tokens WHERE user_id = ? AND kind = ?', [userId, kind]);
  await db.execute('INSERT INTO auth_tokens (user_id, kind, token_hash, expires_at) VALUES (?,?,?,DATE_ADD(NOW(), INTERVAL ? HOUR))', [userId, kind, sha256(t), hours]);
  return t;
}
async function takeToken(token: unknown, kind: string) {
  if (!/^[A-Za-z0-9_-]{20,}$/.test(String(token || ''))) return null;
  const [[row]] = await db.query<RowDataPacket[]>('SELECT id, user_id FROM auth_tokens WHERE token_hash = ? AND kind = ? AND expires_at > NOW()', [sha256(String(token)), kind]);
  if (!row) return null;
  await db.execute('DELETE FROM auth_tokens WHERE id = ?', [row.id]);
  return row.user_id;
}

// Sign-in through a provider that verified the email. Same email as an existing account => link to it instead of making a duplicate.
// A password set before its email was ever verified may belong to someone who only typed this address, so it is dropped together with its sessions.
async function oauthUser(col: string, id: string, email: string, name: string, picture: string) {
  if (!['google_sub', 'github_id'].includes(col)) throw new Error('bad column');
  const [[byId]] = await db.query<RowDataPacket[]>(`SELECT id FROM users WHERE ${col} = ?`, [id]);
  if (byId) {
    await db.execute(`UPDATE users SET email=?, picture=?, email_verified_at=COALESCE(email_verified_at,NOW()), last_login_at=NOW() WHERE id=?`, [email, picture, byId.id]);
    return byId.id;
  }
  const [[same]] = await db.query<RowDataPacket[]>('SELECT id, password_hash, email_verified_at, google_sub, github_id FROM users WHERE email = ? LIMIT 1', [email]);
  if (same) {
    const squat = same.password_hash && !same.email_verified_at && !same.google_sub && !same.github_id;
    if (squat) await db.execute('DELETE FROM sessions WHERE user_id = ?', [same.id]);
    await db.execute(`UPDATE users SET ${col}=?, picture=IF(picture='',?,picture), password_hash=IF(?,NULL,password_hash), email_verified_at=COALESCE(email_verified_at,NOW()), last_login_at=NOW() WHERE id=?`, [id, picture, squat ? 1 : 0, same.id]);
    return same.id;
  }
  const [r] = await db.execute<ResultSetHeader>(`INSERT INTO users (${col}, email, name, picture, email_verified_at) VALUES (?,?,?,?,NOW())`, [id, email, name, picture]);
  return r.insertId;
}

const { GOOGLE_CLIENT_ID: CID, GOOGLE_CLIENT_SECRET: SECRET, GOOGLE_REDIRECT_URI: REDIRECT } = process.env;
const site = () => process.env.SITE_URL || 'http://localhost:3000';
// only same-site paths, so ?next= cannot become an open redirect
// reason codes are safe to show to the user; the detail only goes to the server log
const fail = (res: Response, reason: string, detail?: unknown) => { console.error('[auth] login failed:', reason, detail || ''); res.redirect(`${site()}/?login=error&reason=${reason}`); };
const safeNext = (n: unknown) => (typeof n === 'string' && /^\/(?!\/|\\)/.test(n) ? n : '/');

router.get('/google', (req: Request, res: Response) => {
  if (!CID || !SECRET || !REDIRECT) return res.status(503).json({ error: 'Google login is not configured' });
  const state = rand(16), nonce = rand(16);
  setCookie(res, 'g_oauth', `${state}.${nonce}.${safeNext(req.query.next)}`, 600);
  const q = new URLSearchParams({ client_id: CID, redirect_uri: REDIRECT, response_type: 'code', scope: 'openid email profile', state, nonce, prompt: 'select_account' });
  res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${q}`);
});

router.get('/google/callback', async (req: Request, res: Response, next: NextFunction) => {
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
      body: new URLSearchParams({ code: req.query.code, client_id: CID, client_secret: SECRET, redirect_uri: REDIRECT, grant_type: 'authorization_code' } as Record<string, string>),
    });
    if (!tr.ok) return fail(res, 'token', await tr.text());
    const { id_token } = await tr.json();
    const c = JSON.parse(Buffer.from(String(id_token).split('.')[1], 'base64url').toString());
    const okIss = c.iss === 'https://accounts.google.com' || c.iss === 'accounts.google.com';
    if (!okIss || c.aud !== CID || c.exp * 1000 < Date.now() || c.nonce !== nonce || !c.email_verified) return fail(res, 'claims', JSON.stringify({ okIss, aud: c.aud === CID, nonce: c.nonce === nonce, verified: c.email_verified }));

    await createSession(res, await oauthUser('google_sub', c.sub, c.email, c.name || '', c.picture || ''));
    res.redirect(`${site()}${back}`);
  } catch (e) { fail(res, 'server', (e as Error).stack); }
});

// ---- GitHub OAuth ----
const { GITHUB_CLIENT_ID: GID, GITHUB_CLIENT_SECRET: GSECRET } = process.env;
router.get('/github', (req: Request, res: Response) => {
  if (!GID || !GSECRET) return res.status(503).json({ error: 'GitHub login is not configured' });
  const state = rand(16);
  setCookie(res, 'gh_oauth', `${state}.${safeNext(req.query.next)}`, 600);
  const q = new URLSearchParams({ client_id: GID, scope: 'read:user user:email', state });
  res.redirect(`https://github.com/login/oauth/authorize?${q}`);
});

router.get('/github/callback', async (req: Request, res: Response) => {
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
    await createSession(res, await oauthUser('github_id', String(gh.id), email, gh.name || gh.login || '', gh.avatar_url || ''));
    res.redirect(`${site()}${back}`);
  } catch (e) { fail(res, 'server', (e as Error).stack); }
});

// ---- email + password (scrypt) ----
const scrypt = (pw: string, salt: Buffer) => new Promise<Buffer>((ok, no) => crypto.scrypt(pw, salt, 64, (e, k) => (e ? no(e) : ok(k))));
const hashPw = async (pw: string) => { const salt = crypto.randomBytes(16); return `${salt.toString('hex')}:${(await scrypt(pw, salt)).toString('hex')}`; };
const checkPw = async (pw: string, stored: unknown) => {
  const [salt, key] = String(stored).split(':');
  if (!key) return false;
  return crypto.timingSafeEqual(await scrypt(pw, Buffer.from(salt, 'hex')), Buffer.from(key, 'hex'));
};
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// shortcut: no rate limit on login/register, add express-rate-limit before opening to heavy traffic
router.post('/register', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase(), pw = String(req.body?.password || ''), name = String(req.body?.name || '').trim().slice(0, 60);
    if (tooMany(`reg:${ipOf(req)}`, 10, 3600e3)) return limited(res);
    if (!name || !EMAIL.test(email) || email.length > 255) return res.status(400).json({ error: 'Nhập tên và email hợp lệ' });
    if (pw.length < 8 || pw.length > 200) return res.status(400).json({ error: 'Mật khẩu cần từ 8 ký tự' });
    const [[dup]] = await db.query<RowDataPacket[]>('SELECT id FROM users WHERE email = ? LIMIT 1', [email]);
    if (dup) return res.status(409).json({ error: 'Email này đã có tài khoản, hãy đăng nhập' });
    const [r] = await db.execute<ResultSetHeader>('INSERT INTO users (email, name, password_hash) VALUES (?,?,?)', [email, name, await hashPw(pw)]);
    await createSession(res, r.insertId);
    // a failed mail must not block the sign-up; the user can ask for a new link later
    newToken(r.insertId, 'verify', 24).then((t) => mail.sendVerify({ email, name }, t)).catch((e) => console.error('[auth] verify mail failed:', e.message));
    res.json({ ok: true });
  } catch (e) { next(e); }
});

router.post('/login', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase(), pw = String(req.body?.password || '');
    if (tooMany(`login-ip:${ipOf(req)}`, 20, 15 * 60e3) || tooMany(`login-mail:${email}`, 8, 15 * 60e3)) return limited(res);
    const [[u]] = await db.query<RowDataPacket[]>('SELECT id, password_hash FROM users WHERE email = ? AND password_hash IS NOT NULL LIMIT 1', [email]);
    if (!u || !(await checkPw(pw, u.password_hash))) return res.status(401).json({ error: 'Sai email hoặc mật khẩu' });
    await db.execute('UPDATE users SET last_login_at = NOW() WHERE id = ?', [u.id]);
    await createSession(res, u.id);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

router.post('/verify', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const uid = await takeToken(req.body?.token, 'verify');
    if (!uid) return res.status(400).json({ error: 'Liên kết đã hết hạn hoặc đã dùng rồi' });
    await db.execute('UPDATE users SET email_verified_at = COALESCE(email_verified_at, NOW()) WHERE id = ?', [uid]);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// always the same answer, so the form cannot be used to find out which emails have an account
router.post('/forgot', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    if (tooMany(`forgot-ip:${ipOf(req)}`, 5, 3600e3) || tooMany(`forgot-mail:${email}`, 3, 3600e3)) return limited(res);
    const [[u]] = await db.query<RowDataPacket[]>('SELECT id, name FROM users WHERE email = ? AND password_hash IS NOT NULL LIMIT 1', [email]);
    if (u) mail.sendReset({ email, name: u.name }, await newToken(u.id, 'reset', 1)).catch((e) => console.error('[auth] reset mail failed:', e.message));
    res.json({ ok: true });
  } catch (e) { next(e); }
});

router.post('/reset', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (tooMany(`reset-ip:${ipOf(req)}`, 10, 3600e3)) return limited(res);
    const pw = String(req.body?.password || '');
    if (pw.length < 8 || pw.length > 200) return res.status(400).json({ error: 'Mật khẩu cần từ 8 ký tự' });
    const uid = await takeToken(req.body?.token, 'reset');
    if (!uid) return res.status(400).json({ error: 'Liên kết đã hết hạn hoặc đã dùng rồi' });
    // the link proves the owner reads this mailbox; every old session is signed out
    await db.execute('UPDATE users SET password_hash = ?, email_verified_at = COALESCE(email_verified_at, NOW()) WHERE id = ?', [await hashPw(pw), uid]);
    await db.execute('DELETE FROM sessions WHERE user_id = ?', [uid]);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

router.get('/me', loadUser, (req: Request, res: Response) => res.json({ user: req.user }));

router.post('/logout', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const t = cookies(req).sid;
    if (t) await db.execute('DELETE FROM sessions WHERE id = ?', [sha256(t)]);
    setCookie(res, 'sid', '', 0);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

export default Object.assign(router, { oauthUser }); // oauthUser exposed for tests
