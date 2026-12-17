import { Router, type NextFunction, type Request, type Response } from 'express';
import type { ResultSetHeader, RowDataPacket } from 'mysql2';
import crypto from 'crypto';
import db from '~/db';
import { cookies, setCookie, createSession, loadUser, sha256, rand } from '~/auth';
import * as mail from '~/mail';
import { env } from '~/config/env';
import {
  COOKIE,
  EMAIL_MAX,
  EMAIL_PATTERN,
  NAME_MAX,
  OAUTH,
  OAUTH_COOKIE_TTL_SEC,
  OAUTH_STATE_BYTES,
  PASSWORD_MAX,
  PASSWORD_MIN,
  RATE_LIMIT,
  RATE_LIMIT_MAX_KEYS,
  RESET_TOKEN_HOURS,
  SCRYPT_KEY_LEN,
  SCRYPT_SALT_BYTES,
  TOKEN_PATTERN,
  VERIFY_TOKEN_HOURS,
} from '~/config/constants';

const router = Router();

type Limit = { max: number; windowMs: number };

const hits = new Map<string, number[]>();

function tooMany(key: string, { max, windowMs }: Limit) {
  const now = Date.now();
  const recent = (hits.get(key) || []).filter((time) => now - time < windowMs);
  recent.push(now);
  hits.set(key, recent);

  if (hits.size > RATE_LIMIT_MAX_KEYS) {
    for (const [otherKey, times] of hits) {
      if (!times.some((time) => now - time < windowMs)) hits.delete(otherKey);
    }
  }
  return recent.length > max;
}

function ipOf(req: Request) {
  const forwarded = String(req.headers['x-forwarded-for'] || '')
    .split(',')[0]
    .trim();
  return forwarded || req.ip || '';
}

function sendTooMany(res: Response) {
  return res.status(429).json({ error: 'Thử quá nhiều lần, vui lòng đợi vài phút rồi thử lại' });
}

function bodyText(req: Request, field: string) {
  return String(req.body?.[field] || '');
}

function bodyEmail(req: Request) {
  return bodyText(req, 'email').trim().toLowerCase();
}

function validPassword(password: string) {
  return password.length >= PASSWORD_MIN && password.length <= PASSWORD_MAX;
}

async function newToken(userId: number, kind: string, hours: number) {
  const token = rand();
  await db.execute('DELETE FROM auth_tokens WHERE user_id = ? AND kind = ?', [userId, kind]);
  await db.execute(
    'INSERT INTO auth_tokens (user_id, kind, token_hash, expires_at) VALUES (?,?,?,DATE_ADD(NOW(), INTERVAL ? HOUR))',
    [userId, kind, sha256(token), hours],
  );
  return token;
}

async function takeToken(token: unknown, kind: string) {
  const value = String(token || '');
  if (!TOKEN_PATTERN.test(value)) return null;

  const [[row]] = await db.query<RowDataPacket[]>(
    'SELECT id, user_id FROM auth_tokens WHERE token_hash = ? AND kind = ? AND expires_at > NOW()',
    [sha256(value), kind],
  );
  if (!row) return null;

  await db.execute('DELETE FROM auth_tokens WHERE id = ?', [row.id]);
  return row.user_id;
}

type OAuthColumn = 'google_sub' | 'github_id';

interface OAuthProfile {
  id: string;
  email: string;
  name: string;
  picture: string;
}

// A password set before its email was ever verified may belong to someone who only typed this address,
// so linking a provider to such an account drops that password and its sessions.
async function upsertOAuthUser(column: OAuthColumn, profile: OAuthProfile) {
  const { id, email, name, picture } = profile;

  const [[byProviderId]] = await db.query<RowDataPacket[]>(`SELECT id FROM users WHERE ${column} = ?`, [id]);
  if (byProviderId) {
    await db.execute(
      `UPDATE users SET email=?, picture=?, email_verified_at=COALESCE(email_verified_at,NOW()), last_login_at=NOW()
       WHERE id=?`,
      [email, picture, byProviderId.id],
    );
    return byProviderId.id;
  }

  const [[byEmail]] = await db.query<RowDataPacket[]>(
    'SELECT id, password_hash, email_verified_at, google_sub, github_id FROM users WHERE email = ? LIMIT 1',
    [email],
  );
  if (byEmail) {
    const unverifiedPassword =
      byEmail.password_hash && !byEmail.email_verified_at && !byEmail.google_sub && !byEmail.github_id;
    if (unverifiedPassword) {
      await db.execute('DELETE FROM sessions WHERE user_id = ?', [byEmail.id]);
    }
    await db.execute(
      `UPDATE users SET ${column}=?, picture=IF(picture='',?,picture), password_hash=IF(?,NULL,password_hash),
         email_verified_at=COALESCE(email_verified_at,NOW()), last_login_at=NOW()
       WHERE id=?`,
      [id, picture, unverifiedPassword ? 1 : 0, byEmail.id],
    );
    return byEmail.id;
  }

  const [result] = await db.execute<ResultSetHeader>(
    `INSERT INTO users (${column}, email, name, picture, email_verified_at) VALUES (?,?,?,?,NOW())`,
    [id, email, name, picture],
  );
  return result.insertId;
}

function safeNext(next: unknown) {
  const isLocalPath = typeof next === 'string' && /^\/(?!\/|\\)/.test(next);
  return isLocalPath ? next : '/';
}

function failLogin(res: Response, reason: string, detail?: unknown) {
  console.error('[auth] login failed:', reason, detail || '');
  res.redirect(`${env.siteUrlOrDefault}/?login=error&reason=${reason}`);
}

function readOAuthCookie(req: Request, name: string) {
  const [state, ...rest] = (cookies(req)[name] || '').split('.');
  return { state, parts: rest };
}

function startOAuthCookie(res: Response, name: string, ...values: string[]) {
  setCookie(res, name, values.join('.'), OAUTH_COOKIE_TTL_SEC);
}

function clearCookie(res: Response, name: string) {
  setCookie(res, name, '', 0);
}

async function finishLogin(res: Response, column: OAuthColumn, profile: OAuthProfile, back: string) {
  const userId = await upsertOAuthUser(column, profile);
  await createSession(res, userId);
  res.redirect(`${env.siteUrlOrDefault}${back}`);
}

function decodeJwtPayload(jwt: string) {
  return JSON.parse(Buffer.from(String(jwt).split('.')[1], 'base64url').toString());
}

router.get('/google', (req: Request, res: Response) => {
  const { clientId, clientSecret, redirectUri } = env.google;
  if (!clientId || !clientSecret || !redirectUri) {
    return res.status(503).json({ error: 'Google login is not configured' });
  }

  const state = rand(OAUTH_STATE_BYTES);
  const nonce = rand(OAUTH_STATE_BYTES);
  startOAuthCookie(res, COOKIE.googleOauth, state, nonce, safeNext(req.query.next));

  const query = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: OAUTH.googleScope,
    state,
    nonce,
    prompt: 'select_account',
  });
  res.redirect(`${OAUTH.googleAuthUrl}?${query}`);
});

router.get('/google/callback', async (req: Request, res: Response) => {
  const { clientId, clientSecret, redirectUri } = env.google;
  try {
    const { state, parts } = readOAuthCookie(req, COOKIE.googleOauth);
    const [nonce, ...nextParts] = parts;
    const back = safeNext(nextParts.join('.'));
    clearCookie(res, COOKIE.googleOauth);

    if (!state) {
      return failLogin(
        res,
        'no_cookie',
        'g_oauth cookie missing: browser host differs from SITE_URL, or cookies blocked',
      );
    }
    if (state !== req.query.state || !req.query.code) {
      return failLogin(res, 'bad_state', req.query.error || '');
    }

    const tokenResponse = await fetch(OAUTH.googleTokenUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code: String(req.query.code),
        client_id: clientId!,
        client_secret: clientSecret!,
        redirect_uri: redirectUri!,
        grant_type: 'authorization_code',
      }),
    });
    if (!tokenResponse.ok) return failLogin(res, 'token', await tokenResponse.text());

    // The ID token comes straight from Google's token endpoint over TLS, so no signature check is needed (OIDC Core 3.1.3.7).
    const { id_token } = await tokenResponse.json();
    const claims = decodeJwtPayload(id_token);

    const issuerOk = OAUTH.googleIssuers.includes(claims.iss);
    const audienceOk = claims.aud === clientId;
    const nonceOk = claims.nonce === nonce;
    const expired = claims.exp * 1000 < Date.now();
    if (!issuerOk || !audienceOk || expired || !nonceOk || !claims.email_verified) {
      const detail = { issuerOk, aud: audienceOk, nonce: nonceOk, verified: claims.email_verified };
      return failLogin(res, 'claims', JSON.stringify(detail));
    }

    const profile = {
      id: claims.sub,
      email: claims.email,
      name: claims.name || '',
      picture: claims.picture || '',
    };
    await finishLogin(res, 'google_sub', profile, back);
  } catch (e) {
    failLogin(res, 'server', (e as Error).stack);
  }
});

router.get('/github', (req: Request, res: Response) => {
  const { clientId, clientSecret } = env.github;
  if (!clientId || !clientSecret) {
    return res.status(503).json({ error: 'GitHub login is not configured' });
  }

  const state = rand(OAUTH_STATE_BYTES);
  startOAuthCookie(res, COOKIE.githubOauth, state, safeNext(req.query.next));

  const query = new URLSearchParams({ client_id: clientId, scope: OAUTH.githubScope, state });
  res.redirect(`${OAUTH.githubAuthUrl}?${query}`);
});

async function fetchGithubProfile(accessToken: string): Promise<OAuthProfile | null> {
  const headers = {
    Authorization: `Bearer ${accessToken}`,
    Accept: 'application/vnd.github+json',
    'User-Agent': OAUTH.githubUserAgent,
  };
  const user = await (await fetch(OAUTH.githubUserUrl, { headers })).json();
  const emails = await (await fetch(OAUTH.githubEmailsUrl, { headers })).json();

  const primary = Array.isArray(emails) && emails.find((item) => item.primary && item.verified);
  if (!user.id || !primary?.email) return null;

  return {
    id: String(user.id),
    email: primary.email,
    name: user.name || user.login || '',
    picture: user.avatar_url || '',
  };
}

router.get('/github/callback', async (req: Request, res: Response) => {
  const { clientId, clientSecret } = env.github;
  try {
    const { state, parts } = readOAuthCookie(req, COOKIE.githubOauth);
    const back = safeNext(parts.join('.'));
    clearCookie(res, COOKIE.githubOauth);

    if (!state) return failLogin(res, 'no_cookie', 'gh_oauth cookie missing');
    if (state !== req.query.state || !req.query.code) {
      return failLogin(res, 'bad_state', req.query.error || '');
    }

    const tokenResponse = await fetch(OAUTH.githubTokenUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ client_id: clientId, client_secret: clientSecret, code: req.query.code }),
    });
    const { access_token } = await tokenResponse.json();
    if (!access_token) return failLogin(res, 'token');

    const profile = await fetchGithubProfile(access_token);
    if (!profile) return failLogin(res, 'claims', 'no verified primary email');

    await finishLogin(res, 'github_id', profile, back);
  } catch (e) {
    failLogin(res, 'server', (e as Error).stack);
  }
});

function scrypt(password: string, salt: Buffer) {
  return new Promise<Buffer>((resolve, reject) => {
    crypto.scrypt(password, salt, SCRYPT_KEY_LEN, (error, key) => (error ? reject(error) : resolve(key)));
  });
}

async function hashPassword(password: string) {
  const salt = crypto.randomBytes(SCRYPT_SALT_BYTES);
  const key = await scrypt(password, salt);
  return `${salt.toString('hex')}:${key.toString('hex')}`;
}

async function checkPassword(password: string, stored: unknown) {
  const [salt, key] = String(stored).split(':');
  if (!key) return false;
  const derived = await scrypt(password, Buffer.from(salt, 'hex'));
  return crypto.timingSafeEqual(derived, Buffer.from(key, 'hex'));
}

router.post('/register', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const email = bodyEmail(req);
    const password = bodyText(req, 'password');
    const name = bodyText(req, 'name').trim().slice(0, NAME_MAX);

    if (tooMany(`reg:${ipOf(req)}`, RATE_LIMIT.register)) return sendTooMany(res);
    if (!name || !EMAIL_PATTERN.test(email) || email.length > EMAIL_MAX) {
      return res.status(400).json({ error: 'Nhập tên và email hợp lệ' });
    }
    if (!validPassword(password)) {
      return res.status(400).json({ error: `Mật khẩu cần từ ${PASSWORD_MIN} ký tự` });
    }

    const [[duplicate]] = await db.query<RowDataPacket[]>('SELECT id FROM users WHERE email = ? LIMIT 1', [email]);
    if (duplicate) {
      return res.status(409).json({ error: 'Email này đã có tài khoản, hãy đăng nhập' });
    }

    const [result] = await db.execute<ResultSetHeader>(
      'INSERT INTO users (email, name, password_hash) VALUES (?,?,?)',
      [email, name, await hashPassword(password)],
    );
    await createSession(res, result.insertId);

    newToken(result.insertId, 'verify', VERIFY_TOKEN_HOURS)
      .then((token) => mail.sendVerify({ email, name }, token))
      .catch((e) => console.error('[auth] verify mail failed:', e.message));

    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

router.post('/login', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const email = bodyEmail(req);
    const password = bodyText(req, 'password');

    const limited =
      tooMany(`login-ip:${ipOf(req)}`, RATE_LIMIT.loginIp) || tooMany(`login-mail:${email}`, RATE_LIMIT.loginMail);
    if (limited) return sendTooMany(res);

    const [[user]] = await db.query<RowDataPacket[]>(
      'SELECT id, password_hash FROM users WHERE email = ? AND password_hash IS NOT NULL LIMIT 1',
      [email],
    );
    if (!user || !(await checkPassword(password, user.password_hash))) {
      return res.status(401).json({ error: 'Sai email hoặc mật khẩu' });
    }

    await db.execute('UPDATE users SET last_login_at = NOW() WHERE id = ?', [user.id]);
    await createSession(res, user.id);
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

router.post('/verify', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = await takeToken(req.body?.token, 'verify');
    if (!userId) {
      return res.status(400).json({ error: 'Liên kết đã hết hạn hoặc đã dùng rồi' });
    }
    await db.execute('UPDATE users SET email_verified_at = COALESCE(email_verified_at, NOW()) WHERE id = ?', [userId]);
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

router.post('/forgot', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const email = bodyEmail(req);

    const limited =
      tooMany(`forgot-ip:${ipOf(req)}`, RATE_LIMIT.forgotIp) || tooMany(`forgot-mail:${email}`, RATE_LIMIT.forgotMail);
    if (limited) return sendTooMany(res);

    const [[user]] = await db.query<RowDataPacket[]>(
      'SELECT id, name FROM users WHERE email = ? AND password_hash IS NOT NULL LIMIT 1',
      [email],
    );
    if (user) {
      const token = await newToken(user.id, 'reset', RESET_TOKEN_HOURS);
      mail
        .sendReset({ email, name: user.name }, token)
        .catch((e) => console.error('[auth] reset mail failed:', e.message));
    }
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

router.post('/reset', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (tooMany(`reset-ip:${ipOf(req)}`, RATE_LIMIT.reset)) return sendTooMany(res);

    const password = bodyText(req, 'password');
    if (!validPassword(password)) {
      return res.status(400).json({ error: `Mật khẩu cần từ ${PASSWORD_MIN} ký tự` });
    }

    const userId = await takeToken(req.body?.token, 'reset');
    if (!userId) {
      return res.status(400).json({ error: 'Liên kết đã hết hạn hoặc đã dùng rồi' });
    }

    await db.execute(
      'UPDATE users SET password_hash = ?, email_verified_at = COALESCE(email_verified_at, NOW()) WHERE id = ?',
      [await hashPassword(password), userId],
    );
    await db.execute('DELETE FROM sessions WHERE user_id = ?', [userId]);
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

router.get('/me', loadUser, (req: Request, res: Response) => {
  res.json({ user: req.user });
});

router.post('/logout', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = cookies(req)[COOKIE.session];
    if (token) await db.execute('DELETE FROM sessions WHERE id = ?', [sha256(token)]);
    setCookie(res, COOKIE.session, '', 0);
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

export default router;
