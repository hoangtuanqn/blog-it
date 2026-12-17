import crypto from 'crypto';
import type { NextFunction, Request, Response } from 'express';
import type { RowDataPacket } from 'mysql2';
import db from './db';

const SESSION_DAYS = 30;
const secure = () => (process.env.SITE_URL || '').startsWith('https://');
export const sha256 = (s: string) => crypto.createHash('sha256').update(s).digest('hex');
export const rand = (n = 32) => crypto.randomBytes(n).toString('base64url');

export function cookies(req: Request) {
  const out: Record<string, string> = {};
  for (const part of (req.headers.cookie || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}

export function setCookie(res: Response, name: string, value: string, maxAgeSec: number) {
  const flags = ['Path=/', 'HttpOnly', 'SameSite=Lax', `Max-Age=${maxAgeSec}`];
  if (secure()) flags.push('Secure');
  res.append('Set-Cookie', `${name}=${encodeURIComponent(value)}; ${flags.join('; ')}`);
}

const isAdmin = (email: string) => (process.env.ADMIN_EMAILS || '').toLowerCase().split(',').map((s) => s.trim()).filter(Boolean).includes(String(email).toLowerCase());

export async function createSession(res: Response, userId: number) {
  const token = rand();
  await db.execute('INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL ? DAY))', [sha256(token), userId, SESSION_DAYS]);
  setCookie(res, 'sid', token, SESSION_DAYS * 86400);
}

// sets req.user (or null); never rejects, routes decide with requireUser
export async function loadUser(req: Request, res: Response, next: NextFunction) {
  req.user = null;
  const token = cookies(req).sid;
  if (token) {
    const [rows] = await db.execute<RowDataPacket[]>(
      'SELECT u.id, u.email, u.name, u.picture, (u.google_sub IS NOT NULL OR u.github_id IS NOT NULL OR u.email_verified_at IS NOT NULL) AS verified FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.id = ? AND s.expires_at > NOW()',
      [sha256(token)]
    );
    if (rows[0]) req.user = { ...(rows[0] as Express.User), isAdmin: !!rows[0].verified && isAdmin(rows[0].email) };
  }
  next();
}

export const requireUser = (req: Request, res: Response, next: NextFunction) => (req.user ? next() : res.status(401).json({ error: 'Login required' }));
export const requireAdmin = (req: Request, res: Response, next: NextFunction) => (req.user?.isAdmin ? next() : res.status(403).json({ error: 'Forbidden' }));
