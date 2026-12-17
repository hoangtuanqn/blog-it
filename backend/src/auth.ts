import { vipColumn } from '~/services/vip';
import crypto from 'crypto';
import type { NextFunction, Request, Response } from 'express';
import type { RowDataPacket } from 'mysql2';
import db from '~/db';
import { env } from '~/config/env';
import { COOKIE, SECONDS_PER_DAY, SESSION_DAYS } from '~/config/constants';

export const sha256 = (value: string) => crypto.createHash('sha256').update(value).digest('hex');

export const rand = (bytes = 32) => crypto.randomBytes(bytes).toString('base64url');

export function cookies(req: Request) {
  const parsed: Record<string, string> = {};
  for (const part of (req.headers.cookie || '').split(';')) {
    const separator = part.indexOf('=');
    if (separator > 0) {
      const name = part.slice(0, separator).trim();
      parsed[name] = decodeURIComponent(part.slice(separator + 1).trim());
    }
  }
  return parsed;
}

export function setCookie(res: Response, name: string, value: string, maxAgeSec: number) {
  const flags = ['Path=/', 'HttpOnly', 'SameSite=Lax', `Max-Age=${maxAgeSec}`];
  if (env.isSecure) flags.push('Secure');
  res.append('Set-Cookie', `${name}=${encodeURIComponent(value)}; ${flags.join('; ')}`);
}

function isAdmin(email: string) {
  return env.adminEmails.includes(String(email).toLowerCase());
}

export async function createSession(res: Response, userId: number) {
  const token = rand();
  await db.execute('INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL ? DAY))', [
    sha256(token),
    userId,
    SESSION_DAYS,
  ]);
  setCookie(res, COOKIE.session, token, SESSION_DAYS * SECONDS_PER_DAY);
}

export async function loadUser(req: Request, res: Response, next: NextFunction) {
  req.user = null;
  const token = cookies(req)[COOKIE.session];
  if (token) {
    const [rows] = await db.execute<RowDataPacket[]>(
      `SELECT u.id, u.email, u.name, u.picture,
         (u.google_sub IS NOT NULL OR u.github_id IS NOT NULL OR u.email_verified_at IS NOT NULL) AS verified,
         ${vipColumn('u.id')}
       FROM sessions s JOIN users u ON u.id = s.user_id
       WHERE s.id = ? AND s.expires_at > NOW()`,
      [sha256(token)],
    );
    const row = rows[0];
    if (row) {
      req.user = { ...(row as Express.User), isAdmin: !!row.verified && isAdmin(row.email), vip: !!row.vip };
    }
  }
  next();
}

export function requireUser(req: Request, res: Response, next: NextFunction) {
  if (req.user) return next();
  res.status(401).json({ error: 'Login required' });
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (req.user?.isAdmin) return next();
  res.status(403).json({ error: 'Forbidden' });
}
