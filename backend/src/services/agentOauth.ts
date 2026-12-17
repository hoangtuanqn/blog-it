import crypto from 'crypto';
import type { ResultSetHeader, RowDataPacket } from 'mysql2';
import { SignJWT, errors, exportJWK, generateKeyPair, importJWK, jwtVerify, type JWK } from 'jose';
import db from '~/db';
import { env } from '~/config/env';
import { AGENT_OAUTH } from '~/config/constants';
import { rand, sha256 } from '~/auth';

export const issuer = () => new URL(env.siteUrlOrDefault).origin;

const SUPPORTED_SCOPES = Object.keys(AGENT_OAUTH.scopes);
const LOOPBACK_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);

export interface AgentClient {
  id: string;
  name: string;
  redirectUris: string[];
}

export interface AuthRequest {
  clientId: string;
  redirectUri: string;
  scope: string[];
  codeChallenge: string;
}

export class OAuthError extends Error {
  constructor(
    public error: string,
    public description: string,
    public status = 400,
  ) {
    super(description);
  }
}

export function isValidRedirectUri(value: unknown): value is string {
  if (typeof value !== 'string' || value.length > AGENT_OAUTH.redirectUriMax) return false;
  try {
    const url = new URL(value);
    if (url.hash) return false;
    if (url.protocol === 'https:') return true;
    return url.protocol === 'http:' && LOOPBACK_HOSTS.has(url.hostname);
  } catch {
    return false;
  }
}

export function parseScope(raw: unknown): string[] {
  const requested = String(raw ?? '')
    .split(' ')
    .filter(Boolean);
  const scope = requested.length ? requested : [AGENT_OAUTH.defaultScope];
  const unknown = scope.find((item) => !SUPPORTED_SCOPES.includes(item));
  if (unknown) throw new OAuthError('invalid_scope', `Unknown scope: ${unknown}`);
  return [...new Set(scope)];
}

export async function registerClient(name: unknown, redirectUris: unknown): Promise<AgentClient> {
  const cleanName = typeof name === 'string' ? name.trim().slice(0, AGENT_OAUTH.clientNameMax) : '';
  if (!cleanName) throw new OAuthError('invalid_client_metadata', 'client_name is required');
  if (
    !Array.isArray(redirectUris) ||
    redirectUris.length < 1 ||
    redirectUris.length > AGENT_OAUTH.redirectUrisMax ||
    !redirectUris.every(isValidRedirectUri)
  ) {
    throw new OAuthError(
      'invalid_redirect_uri',
      'redirect_uris must be 1-5 https URLs (or http loopback) without fragments',
    );
  }

  const id = rand(AGENT_OAUTH.idBytes);
  await db.execute('INSERT INTO oauth_clients (id, name, redirect_uris) VALUES (?, ?, ?)', [
    id,
    cleanName,
    JSON.stringify(redirectUris),
  ]);
  return { id, name: cleanName, redirectUris };
}

export async function findClient(id: unknown): Promise<AgentClient | null> {
  if (typeof id !== 'string' || id.length !== 22) return null;
  const [rows] = await db.execute<RowDataPacket[]>('SELECT id, name, redirect_uris FROM oauth_clients WHERE id = ?', [
    id,
  ]);
  const row = rows[0];
  if (!row) return null;
  const redirectUris = typeof row.redirect_uris === 'string' ? JSON.parse(row.redirect_uris) : row.redirect_uris;
  return { id: row.id, name: row.name, redirectUris };
}

// redirect_uri must match a registered URI exactly; never redirect to an unregistered one
export async function validateAuthRequest(params: Record<string, unknown>) {
  const client = await findClient(params.client_id);
  if (!client) throw new OAuthError('invalid_client', 'Unknown client_id', 401);

  const redirectUri = params.redirect_uri;
  if (typeof redirectUri !== 'string' || !client.redirectUris.includes(redirectUri)) {
    throw new OAuthError('invalid_request', 'redirect_uri does not match a registered URI');
  }
  if (params.response_type !== 'code') throw new OAuthError('unsupported_response_type', 'response_type must be code');

  const challenge = params.code_challenge;
  if (
    params.code_challenge_method !== 'S256' ||
    typeof challenge !== 'string' ||
    !/^[A-Za-z0-9_-]{43}$/.test(challenge)
  ) {
    throw new OAuthError('invalid_request', 'PKCE with code_challenge_method=S256 is required');
  }

  const request: AuthRequest = {
    clientId: client.id,
    redirectUri,
    scope: parseScope(params.scope),
    codeChallenge: challenge,
  };
  return { client, request };
}

export async function createAuthCode(request: AuthRequest, userId: number) {
  const code = rand(AGENT_OAUTH.codeBytes);
  await db.execute(
    `INSERT INTO oauth_codes (code_hash, family_id, client_id, user_id, redirect_uri, scope, code_challenge, expires_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL ? SECOND))`,
    [
      sha256(code),
      rand(AGENT_OAUTH.idBytes),
      request.clientId,
      userId,
      request.redirectUri,
      request.scope.join(' '),
      request.codeChallenge,
      AGENT_OAUTH.codeTtlSec,
    ],
  );
  return code;
}

const pkceMatches = (verifier: string, challenge: string) =>
  crypto.createHash('sha256').update(verifier).digest('base64url') === challenge;

export async function revokeFamily(familyId: string) {
  await db.execute('UPDATE oauth_refresh_tokens SET revoked_at = NOW() WHERE family_id = ? AND revoked_at IS NULL', [
    familyId,
  ]);
}

async function issueRefreshToken(familyId: string, clientId: string, userId: number, scope: string) {
  const token = rand(AGENT_OAUTH.codeBytes);
  await db.execute(
    `INSERT INTO oauth_refresh_tokens (token_hash, family_id, client_id, user_id, scope, expires_at)
     VALUES (?, ?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL ? DAY))`,
    [sha256(token), familyId, clientId, userId, scope, AGENT_OAUTH.refreshTtlDays],
  );
  return token;
}

export async function exchangeCode(params: {
  code: unknown;
  clientId: unknown;
  redirectUri: unknown;
  verifier: unknown;
}) {
  const client = await findClient(params.clientId);
  if (!client) throw new OAuthError('invalid_client', 'Unknown client_id', 401);
  if (
    typeof params.code !== 'string' ||
    typeof params.verifier !== 'string' ||
    !/^[A-Za-z0-9._~-]{43,128}$/.test(params.verifier)
  ) {
    throw new OAuthError('invalid_grant', 'Invalid code or code_verifier');
  }

  const [rows] = await db.execute<RowDataPacket[]>(
    'SELECT *, expires_at < NOW() AS expired FROM oauth_codes WHERE code_hash = ?',
    [sha256(params.code)],
  );
  const row = rows[0];
  if (!row || row.client_id !== client.id) throw new OAuthError('invalid_grant', 'Invalid code');

  if (row.used_at) {
    await revokeFamily(row.family_id);
    throw new OAuthError('invalid_grant', 'Code already used');
  }
  if (row.expired || row.redirect_uri !== params.redirectUri || !pkceMatches(params.verifier, row.code_challenge)) {
    throw new OAuthError('invalid_grant', 'Code expired or redirect_uri / code_verifier mismatch');
  }

  const [claimed] = await db.execute<ResultSetHeader>(
    'UPDATE oauth_codes SET used_at = NOW() WHERE code_hash = ? AND used_at IS NULL',
    [row.code_hash],
  );
  if (claimed.affectedRows !== 1) {
    await revokeFamily(row.family_id);
    throw new OAuthError('invalid_grant', 'Code already used');
  }
  return issueTokens(row.family_id, client.id, row.user_id, row.scope);
}

export async function refreshTokens(params: { refreshToken: unknown; clientId: unknown; scope: unknown }) {
  const client = await findClient(params.clientId);
  if (!client) throw new OAuthError('invalid_client', 'Unknown client_id', 401);
  if (typeof params.refreshToken !== 'string') throw new OAuthError('invalid_grant', 'Invalid refresh_token');

  const [rows] = await db.execute<RowDataPacket[]>(
    'SELECT *, expires_at < NOW() AS expired FROM oauth_refresh_tokens WHERE token_hash = ?',
    [sha256(params.refreshToken)],
  );
  const row = rows[0];
  if (!row || row.client_id !== client.id) throw new OAuthError('invalid_grant', 'Invalid refresh_token');

  const [claimed] = await db.execute<ResultSetHeader>(
    'UPDATE oauth_refresh_tokens SET used_at = NOW() WHERE token_hash = ? AND used_at IS NULL AND revoked_at IS NULL',
    [row.token_hash],
  );
  if (claimed.affectedRows !== 1) {
    await revokeFamily(row.family_id);
    throw new OAuthError('invalid_grant', 'Refresh token already used or revoked');
  }
  if (row.expired) throw new OAuthError('invalid_grant', 'Refresh token expired');

  const granted: string[] = row.scope.split(' ');
  const scope = params.scope ? parseScope(params.scope) : granted;
  if (!scope.every((item) => granted.includes(item)))
    throw new OAuthError('invalid_scope', 'Scope exceeds the original grant');
  return issueTokens(row.family_id, client.id, row.user_id, scope.join(' '));
}

export async function revokeToken(token: unknown, clientId: unknown) {
  if (typeof token !== 'string') return;
  const [rows] = await db.execute<RowDataPacket[]>(
    'SELECT family_id, client_id FROM oauth_refresh_tokens WHERE token_hash = ?',
    [sha256(token)],
  );
  if (rows[0]) {
    if (rows[0].client_id === clientId) await revokeFamily(rows[0].family_id);
    return;
  }

  // an access token: revoke the whole grant it came from
  try {
    const { verifyKey } = await loadSigningKey();
    const { payload } = await jwtVerify(token, verifyKey, {
      issuer: issuer(),
      audience: issuer(),
      algorithms: ['ES256'],
    });
    if (typeof payload.fid === 'string') await revokeFamily(payload.fid);
  } catch {
    // RFC 7009: unknown or invalid tokens are not an error
  }
}

let signingKey: { key: CryptoKey; verifyKey: CryptoKey; kid: string; publicJwk: JWK } | null = null;

async function loadSigningKey() {
  if (signingKey) return signingKey;
  if (!env.oauthSigningJwk) throw new OAuthError('server_error', 'OAuth signing key is not configured', 503);

  const jwk = JSON.parse(env.oauthSigningJwk) as JWK;
  const { d: _private, ...publicJwk } = jwk;
  const publicWithMeta: JWK = { ...publicJwk, use: 'sig', alg: 'ES256' };
  signingKey = {
    key: (await importJWK(jwk, 'ES256')) as CryptoKey,
    verifyKey: (await importJWK(publicWithMeta, 'ES256')) as CryptoKey,
    kid: String(jwk.kid),
    publicJwk: publicWithMeta,
  };
  return signingKey;
}

export async function publicJwks() {
  return { keys: [(await loadSigningKey()).publicJwk] };
}

export async function issueTokens(familyId: string, clientId: string, userId: number, scope: string) {
  const { key, kid } = await loadSigningKey();
  const accessToken = await new SignJWT({ scope, client_id: clientId, fid: familyId })
    .setProtectedHeader({ alg: 'ES256', kid })
    .setIssuer(issuer())
    .setAudience(issuer())
    .setSubject(String(userId))
    .setJti(rand(8))
    .setIssuedAt()
    .setExpirationTime(`${AGENT_OAUTH.accessTtlSec}s`)
    .sign(key);

  return {
    access_token: accessToken,
    token_type: 'Bearer',
    expires_in: AGENT_OAUTH.accessTtlSec,
    refresh_token: await issueRefreshToken(familyId, clientId, userId, scope),
    scope,
  };
}

export async function verifyAccessToken(token: string) {
  const { verifyKey } = await loadSigningKey();
  const { payload } = await jwtVerify(token, verifyKey, {
    issuer: issuer(),
    audience: issuer(),
    algorithms: ['ES256'],
  });

  // access tokens are stateless, so revocation is enforced through the refresh-token family
  const [rows] = await db.execute<RowDataPacket[]>(
    'SELECT 1 FROM oauth_refresh_tokens WHERE family_id = ? AND revoked_at IS NULL LIMIT 1',
    [String(payload.fid)],
  );
  if (!rows.length) throw new errors.JWTInvalid('Token family revoked');
  return { userId: Number(payload.sub), scope: String(payload.scope ?? '').split(' ') };
}

export async function generateSigningJwk() {
  const { privateKey } = await generateKeyPair('ES256', { extractable: true });
  const jwk = await exportJWK(privateKey);
  return JSON.stringify({ ...jwk, kid: rand(8), alg: 'ES256', use: 'sig' });
}

export async function pruneOauth() {
  await db.execute('DELETE FROM oauth_codes WHERE expires_at < DATE_SUB(NOW(), INTERVAL 1 DAY)');
  await db.execute('DELETE FROM oauth_refresh_tokens WHERE expires_at < DATE_SUB(NOW(), INTERVAL 1 DAY)');
  await db.execute(
    `DELETE FROM oauth_clients WHERE created_at < DATE_SUB(NOW(), INTERVAL 7 DAY)
     AND NOT EXISTS (SELECT 1 FROM oauth_codes WHERE client_id = oauth_clients.id)
     AND NOT EXISTS (SELECT 1 FROM oauth_refresh_tokens WHERE client_id = oauth_clients.id)`,
  );
}
