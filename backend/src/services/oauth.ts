import type { ResultSetHeader, RowDataPacket } from 'mysql2';
import db from '~/db';
import { OAUTH } from '~/config/constants';

export type OAuthColumn = 'google_sub' | 'github_id';

export interface OAuthProfile {
  id: string;
  email: string;
  name: string;
  picture: string;
}

export interface GoogleClaims {
  iss: string;
  aud: string;
  nonce: string;
  exp: number;
  sub: string;
  email: string;
  email_verified?: boolean;
  name?: string;
  picture?: string;
}

export function safeNext(next: unknown) {
  const isLocalPath = typeof next === 'string' && /^\/(?!\/|\\)/.test(next);
  return isLocalPath ? next : '/';
}

export function decodeJwtPayload(jwt: string): GoogleClaims {
  return JSON.parse(Buffer.from(String(jwt).split('.')[1], 'base64url').toString());
}

export async function fetchGithubProfile(accessToken: string): Promise<OAuthProfile | null> {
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

// A password set before its email was ever verified may belong to someone who only typed this address,
// so linking a provider to such an account drops that password and its sessions.
export async function upsertOAuthUser(column: OAuthColumn, profile: OAuthProfile) {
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
  if (byEmail) return linkProviderToExistingUser(column, profile, byEmail);

  const [result] = await db.execute<ResultSetHeader>(
    `INSERT INTO users (${column}, email, name, picture, email_verified_at) VALUES (?,?,?,?,NOW())`,
    [id, email, name, picture],
  );
  return result.insertId;
}

async function linkProviderToExistingUser(column: OAuthColumn, profile: OAuthProfile, existing: RowDataPacket) {
  const unverifiedPassword =
    existing.password_hash && !existing.email_verified_at && !existing.google_sub && !existing.github_id;
  if (unverifiedPassword) {
    await db.execute('DELETE FROM sessions WHERE user_id = ?', [existing.id]);
  }
  await db.execute(
    `UPDATE users SET ${column}=?, picture=IF(picture='',?,picture), password_hash=IF(?,NULL,password_hash),
       email_verified_at=COALESCE(email_verified_at,NOW()), last_login_at=NOW()
     WHERE id=?`,
    [profile.id, profile.picture, unverifiedPassword ? 1 : 0, existing.id],
  );
  return existing.id;
}
