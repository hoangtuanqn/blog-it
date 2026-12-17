import type { RowDataPacket } from 'mysql2';
import db from '~/db';
import { rand, sha256 } from '~/auth';
import { TOKEN_PATTERN } from '~/config/constants';

export async function issueToken(userId: number, kind: string, hours: number) {
  const token = rand();
  await db.execute('DELETE FROM auth_tokens WHERE user_id = ? AND kind = ?', [userId, kind]);
  await db.execute(
    'INSERT INTO auth_tokens (user_id, kind, token_hash, expires_at) VALUES (?,?,?,DATE_ADD(NOW(), INTERVAL ? HOUR))',
    [userId, kind, sha256(token), hours],
  );
  return token;
}

export async function consumeToken(token: unknown, kind: string) {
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
