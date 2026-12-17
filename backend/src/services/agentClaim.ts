import crypto from 'crypto';
import type { ResultSetHeader, RowDataPacket } from 'mysql2';
import db from '~/db';
import { rand, sha256 } from '~/auth';
import { AGENT_CLAIM, AGENT_OAUTH } from '~/config/constants';
import { OAuthError, issueTokens } from '~/services/agentOauth';

const codeHash = (claimId: string, code: string) => sha256(`${claimId}:${code}`);
const newCode = () =>
  String(crypto.randomInt(AGENT_CLAIM.codeMax)).padStart(String(AGENT_CLAIM.codeMax - 1).length, '0');

export interface NewClaim {
  id: string;
  claimToken: string;
  userCode: string;
  expiresAt: Date;
}

export async function createClaim(email: string): Promise<NewClaim> {
  const id = rand(AGENT_OAUTH.idBytes);
  const claimToken = rand(AGENT_OAUTH.codeBytes);
  const userCode = newCode();
  await db.execute(
    `INSERT INTO agent_claims (id, claim_hash, code_hash, email, scope, expires_at)
     VALUES (?, ?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL ? SECOND))`,
    [id, sha256(claimToken), codeHash(id, userCode), email.toLowerCase(), AGENT_CLAIM.scope, AGENT_CLAIM.ttlSec],
  );
  return { id, claimToken, userCode, expiresAt: new Date(Date.now() + AGENT_CLAIM.ttlSec * 1000) };
}

// spec: when the code expired the agent asks for a new one with the same claim_token, within an outer window
export async function reissueCode(claimToken: unknown) {
  if (typeof claimToken !== 'string') throw new OAuthError('invalid_request', 'claim_token is required');
  const [rows] = await db.execute<RowDataPacket[]>(
    `SELECT id, consumed_at, denied_at, approved_at, expires_at < NOW() AS expired,
            created_at < DATE_SUB(NOW(), INTERVAL ? MINUTE) AS stale
     FROM agent_claims WHERE claim_hash = ?`,
    [AGENT_CLAIM.reclaimWindowMin, sha256(claimToken)],
  );
  const row = rows[0];
  if (!row || row.consumed_at || row.denied_at || row.stale)
    throw new OAuthError('claim_expired', 'Start a new registration');
  if (row.approved_at || !row.expired) throw new OAuthError('invalid_request', 'The current user_code is still valid');

  const userCode = newCode();
  await db.execute(
    `UPDATE agent_claims SET code_hash = ?, expires_at = DATE_ADD(NOW(), INTERVAL ? SECOND) WHERE id = ?`,
    [codeHash(row.id, userCode), AGENT_CLAIM.ttlSec, row.id],
  );
  return { userCode, expiresIn: AGENT_CLAIM.ttlSec };
}

// a claim is only visible to the signed-in user whose email it was created for
export async function findClaimForUser(email: string, code: unknown) {
  if (typeof code !== 'string' || !/^\d{6}$/.test(code)) return null;
  const [rows] = await db.execute<RowDataPacket[]>(
    `SELECT id, code_hash, scope FROM agent_claims
     WHERE email = ? AND expires_at > NOW() AND approved_at IS NULL AND denied_at IS NULL AND consumed_at IS NULL`,
    [email.toLowerCase()],
  );
  return rows.find((row) => row.code_hash === codeHash(row.id, code)) ?? null;
}

export async function resolveClaim(claimId: string, userId: number, approvedScope: string | null) {
  const column = approvedScope ? 'approved_at' : 'denied_at';
  const [result] = await db.execute<ResultSetHeader>(
    `UPDATE agent_claims SET ${column} = NOW(), user_id = ?, scope = COALESCE(?, scope),
       expires_at = DATE_ADD(NOW(), INTERVAL ${AGENT_CLAIM.ttlSec} SECOND)
     WHERE id = ? AND approved_at IS NULL AND denied_at IS NULL AND consumed_at IS NULL`,
    [userId, approvedScope, claimId],
  );
  return result.affectedRows === 1;
}

async function ensureClaimClient() {
  await db.execute('INSERT IGNORE INTO oauth_clients (id, name, redirect_uris) VALUES (?, ?, ?)', [
    AGENT_CLAIM.clientId,
    AGENT_CLAIM.clientName,
    '[]',
  ]);
}

export async function exchangeClaim(claimToken: unknown) {
  if (typeof claimToken !== 'string') throw new OAuthError('invalid_request', 'claim_token is required');
  const [rows] = await db.execute<RowDataPacket[]>(
    `SELECT *, expires_at < NOW() AS expired,
            last_poll_at IS NOT NULL AND last_poll_at > DATE_SUB(NOW(), INTERVAL ? SECOND) AS too_fast
     FROM agent_claims WHERE claim_hash = ?`,
    [AGENT_CLAIM.intervalSec, sha256(claimToken)],
  );
  const row = rows[0];
  if (!row || row.consumed_at) throw new OAuthError('invalid_grant', 'Unknown or already used claim_token');

  await db.execute('UPDATE agent_claims SET last_poll_at = NOW() WHERE id = ?', [row.id]);
  if (row.too_fast) throw new OAuthError('slow_down', 'Poll less often');
  if (row.denied_at) throw new OAuthError('access_denied', 'The user denied the request');
  if (row.expired) throw new OAuthError('expired_token', 'The user_code expired, request a new one');
  if (!row.approved_at) throw new OAuthError('authorization_pending', 'Waiting for the user');

  const [claimed] = await db.execute<ResultSetHeader>(
    'UPDATE agent_claims SET consumed_at = NOW() WHERE id = ? AND consumed_at IS NULL',
    [row.id],
  );
  if (claimed.affectedRows !== 1) throw new OAuthError('invalid_grant', 'Unknown or already used claim_token');

  try {
    await ensureClaimClient();
    const tokens = await issueTokens(rand(AGENT_OAUTH.idBytes), AGENT_CLAIM.clientId, row.user_id, row.scope);
    return { ...tokens, client_id: AGENT_CLAIM.clientId };
  } catch (err) {
    await db.execute('UPDATE agent_claims SET consumed_at = NULL WHERE id = ?', [row.id]);
    throw err;
  }
}

export async function pruneClaims() {
  await db.execute('DELETE FROM agent_claims WHERE expires_at < DATE_SUB(NOW(), INTERVAL 1 DAY)');
}
