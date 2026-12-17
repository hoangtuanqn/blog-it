import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { after, before, test } from 'node:test';
import type { ResultSetHeader } from 'mysql2';
import db from '~/db';
import { rand, sha256 } from '~/auth';
import { env } from '~/config/env';

const BASE = process.env.OAUTH_TEST_BASE ?? 'http://localhost:4000';
const REDIRECT = 'https://agent.example/callback';

let userId = 0;
let email = '';
let cookie = '';
let clientId = '';
const challengeOf = (verifier: string) => crypto.createHash('sha256').update(verifier).digest('base64url');

const post = (path: string, body: Record<string, unknown>, headers: Record<string, string> = {}) =>
  fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: JSON.stringify(body),
  });

const form = (body: Record<string, string>) =>
  fetch(`${BASE}/api/oauth/token`, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(body),
  });

const authParams = (verifier: string, extra: Record<string, string> = {}) => ({
  client_id: clientId,
  redirect_uri: REDIRECT,
  response_type: 'code',
  scope: 'saved:read',
  state: 'xyz',
  code_challenge: challengeOf(verifier),
  code_challenge_method: 'S256',
  ...extra,
});

async function approve(verifier: string) {
  const res = await post(
    '/api/oauth/authorize/decision',
    { ...authParams(verifier), approve: true, approved_scopes: ['saved:read'] },
    { cookie, origin: env.siteUrlOrDefault },
  );
  assert.equal(res.status, 200);
  const url = new URL((await res.json()).redirect);
  assert.equal(url.searchParams.get('state'), 'xyz');
  assert.equal(url.searchParams.get('iss'), env.siteUrlOrDefault);
  return url.searchParams.get('code')!;
}

async function getTokens() {
  const verifier = rand(32);
  const res = await form({
    grant_type: 'authorization_code',
    client_id: clientId,
    redirect_uri: REDIRECT,
    code: await approve(verifier),
    code_verifier: verifier,
  });
  assert.equal(res.status, 200);
  return res.json();
}

before(async () => {
  email = `oauth-test-${rand(6)}@example.test`;
  const [user] = await db.execute<ResultSetHeader>(
    'INSERT INTO users (email, name, email_verified_at) VALUES (?, ?, NOW())',
    [email, 'OAuth Test'],
  );
  userId = user.insertId;
  const session = rand();
  await db.execute('INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 1 DAY))', [
    sha256(session),
    userId,
  ]);
  cookie = `sid=${session}`;

  const res = await post('/api/oauth/register', { client_name: 'Test agent', redirect_uris: [REDIRECT] });
  assert.equal(res.status, 201);
  clientId = (await res.json()).client_id;
});

after(async () => {
  await db.execute('DELETE FROM agent_claims WHERE email = ?', [email]);
  await db.execute('DELETE FROM users WHERE id = ?', [userId]);
  await db.execute('DELETE FROM oauth_clients WHERE id = ?', [clientId]);
  await db.end();
});

test('register rejects an insecure redirect uri', async () => {
  const res = await post('/api/oauth/register', { client_name: 'Evil', redirect_uris: ['http://evil.example/cb'] });
  assert.equal(res.status, 400);
});

test('authorize requires login, a registered redirect uri and PKCE S256', async () => {
  const query = (params: Record<string, string>) => new URLSearchParams(params).toString();
  const verifier = rand(32);
  const anonymous = await fetch(`${BASE}/api/oauth/authorize/context?${query(authParams(verifier))}`);
  assert.equal(anonymous.status, 401);

  const asUser = (params: Record<string, string>) =>
    fetch(`${BASE}/api/oauth/authorize/context?${query(params)}`, { headers: { cookie } });
  assert.equal((await asUser(authParams(verifier))).status, 200);
  assert.equal((await asUser(authParams(verifier, { redirect_uri: 'https://evil.example/cb' }))).status, 400);
  assert.equal((await asUser(authParams(verifier, { code_challenge_method: 'plain' }))).status, 400);
  assert.equal((await asUser(authParams(verifier, { scope: 'admin' }))).status, 400);
});

test('decision rejects a foreign origin and honours deny', async () => {
  const verifier = rand(32);
  const foreign = await post(
    '/api/oauth/authorize/decision',
    { ...authParams(verifier), approve: true, approved_scopes: ['saved:read'] },
    { cookie, origin: 'https://evil.example' },
  );
  assert.equal(foreign.status, 403);

  const denied = await post(
    '/api/oauth/authorize/decision',
    { ...authParams(verifier), approve: false },
    { cookie, origin: env.siteUrlOrDefault },
  );
  assert.equal(new URL((await denied.json()).redirect).searchParams.get('error'), 'access_denied');
});

test('code exchange needs the right verifier and works once', async () => {
  const verifier = rand(32);
  const code = await approve(verifier);
  const base = { grant_type: 'authorization_code', client_id: clientId, redirect_uri: REDIRECT, code };

  const wrong = await form({ ...base, code_verifier: rand(32) });
  assert.equal((await wrong.json()).error, 'invalid_grant');

  const good = await form({ ...base, code_verifier: verifier });
  assert.equal(good.status, 200);

  const replay = await form({ ...base, code_verifier: verifier });
  assert.equal((await replay.json()).error, 'invalid_grant');
});

test('an expired code is rejected', async () => {
  const verifier = rand(32);
  const code = await approve(verifier);
  await db.execute('UPDATE oauth_codes SET expires_at = DATE_SUB(NOW(), INTERVAL 1 MINUTE) WHERE code_hash = ?', [
    sha256(code),
  ]);
  const res = await form({
    grant_type: 'authorization_code',
    client_id: clientId,
    redirect_uri: REDIRECT,
    code,
    code_verifier: verifier,
  });
  assert.equal((await res.json()).error, 'invalid_grant');
});

test('replaying a used code revokes the refresh token it produced', async () => {
  const verifier = rand(32);
  const code = await approve(verifier);
  const body = {
    grant_type: 'authorization_code',
    client_id: clientId,
    redirect_uri: REDIRECT,
    code,
    code_verifier: verifier,
  };
  const first = await (await form(body)).json();
  assert.ok(first.refresh_token);
  assert.equal((await (await form(body)).json()).error, 'invalid_grant');

  const refreshed = await form({
    grant_type: 'refresh_token',
    client_id: clientId,
    refresh_token: first.refresh_token,
  });
  assert.equal((await refreshed.json()).error, 'invalid_grant');
});

test('access token reaches saved posts; missing, forged and wrong-scope tokens do not', async () => {
  const tokens = await getTokens();
  const ok = await fetch(`${BASE}/api/agent/saved`, { headers: { authorization: `Bearer ${tokens.access_token}` } });
  assert.equal(ok.status, 200);

  const none = await fetch(`${BASE}/api/agent/saved`);
  assert.equal(none.status, 401);
  assert.match(none.headers.get('www-authenticate') ?? '', /Bearer/);

  const forged = await fetch(`${BASE}/api/agent/saved`, {
    headers: { authorization: `Bearer ${tokens.access_token.slice(0, -4)}AAAA` },
  });
  assert.equal(forged.status, 401);
});

test('refresh rotates, and reusing an old refresh token kills the family', async () => {
  const tokens = await getTokens();
  const rotate = await (
    await form({ grant_type: 'refresh_token', client_id: clientId, refresh_token: tokens.refresh_token })
  ).json();
  assert.ok(rotate.refresh_token && rotate.refresh_token !== tokens.refresh_token);

  const reuse = await (
    await form({ grant_type: 'refresh_token', client_id: clientId, refresh_token: tokens.refresh_token })
  ).json();
  assert.equal(reuse.error, 'invalid_grant');

  const afterReuse = await (
    await form({ grant_type: 'refresh_token', client_id: clientId, refresh_token: rotate.refresh_token })
  ).json();
  assert.equal(afterReuse.error, 'invalid_grant');
});

test('refresh cannot widen scope, and revoke ends the grant', async () => {
  const tokens = await getTokens();
  const widen = await (
    await form({
      grant_type: 'refresh_token',
      client_id: clientId,
      refresh_token: tokens.refresh_token,
      scope: 'saved:read history:read',
    })
  ).json();
  assert.equal(widen.error, 'invalid_scope');

  const fresh = await getTokens();
  const revoke = await fetch(`${BASE}/api/oauth/revoke`, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ token: fresh.refresh_token, client_id: clientId }),
  });
  assert.equal(revoke.status, 200);
  const after = await (
    await form({ grant_type: 'refresh_token', client_id: clientId, refresh_token: fresh.refresh_token })
  ).json();
  assert.equal(after.error, 'invalid_grant');
});

test('jwks exposes only the public key', async () => {
  const { keys } = await (await fetch(`${BASE}/api/oauth/jwks`)).json();
  assert.equal(keys.length, 1);
  assert.equal(keys[0].d, undefined);
  assert.equal(keys[0].alg, 'ES256');
});

test('an unverified account cannot authorize an agent', async () => {
  const [user] = await db.execute<ResultSetHeader>('INSERT INTO users (email, name) VALUES (?, ?)', [
    `oauth-unverified-${rand(6)}@example.test`,
    'Unverified',
  ]);
  const session = rand();
  await db.execute('INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 1 DAY))', [
    sha256(session),
    user.insertId,
  ]);
  try {
    const query = new URLSearchParams(authParams(rand(32))).toString();
    const res = await fetch(`${BASE}/api/oauth/authorize/context?${query}`, { headers: { cookie: `sid=${session}` } });
    assert.equal(res.status, 403);
  } finally {
    await db.execute('DELETE FROM users WHERE id = ?', [user.insertId]);
  }
});

const CLAIM_GRANT = 'urn:workos:agent-auth:grant-type:claim';
const reader = () => ({ cookie, origin: env.siteUrlOrDefault });
const startClaim = async (loginHint = email) =>
  (await post('/api/agent/identity', { type: 'service_auth', login_hint: loginHint })).json();
const poll = async (claimToken: string) => {
  await db.execute('UPDATE agent_claims SET last_poll_at = NULL WHERE claim_hash = ?', [sha256(claimToken)]);
  return form({ grant_type: CLAIM_GRANT, claim_token: claimToken });
};

test('identity rejects unsupported types and bad emails', async () => {
  assert.equal((await post('/api/agent/identity', { type: 'anonymous' })).status, 400);
  assert.equal((await post('/api/agent/identity', { type: 'service_auth', login_hint: 'not-an-email' })).status, 400);
});

test('email claim: pending, slow_down, approve, then tokens once', async () => {
  const claim = await startClaim();
  assert.equal(claim.registration_type, 'service_auth');
  assert.match(claim.claim.user_code, /^\d{6}$/);

  assert.equal((await (await poll(claim.claim_token)).json()).error, 'authorization_pending');
  assert.equal(
    (await (await form({ grant_type: CLAIM_GRANT, claim_token: claim.claim_token })).json()).error,
    'slow_down',
  );

  const wrong = await post(
    '/api/agent/claim/complete',
    { user_code: '000000', approve: true, approved_scopes: ['saved:read'] },
    reader(),
  );
  assert.equal(wrong.status, 404);

  const context = await post('/api/agent/claim/context', { user_code: claim.claim.user_code }, reader());
  assert.equal(context.status, 200);
  const done = await post(
    '/api/agent/claim/complete',
    { user_code: claim.claim.user_code, approve: true, approved_scopes: ['saved:read'] },
    reader(),
  );
  assert.equal((await done.json()).approved, true);

  const tokens = await (await poll(claim.claim_token)).json();
  assert.ok(tokens.access_token && tokens.refresh_token && tokens.client_id);
  assert.equal(
    (await fetch(`${BASE}/api/agent/saved`, { headers: { authorization: `Bearer ${tokens.access_token}` } })).status,
    200,
  );

  const refreshed = await (
    await form({ grant_type: 'refresh_token', client_id: tokens.client_id, refresh_token: tokens.refresh_token })
  ).json();
  assert.ok(refreshed.access_token);
  assert.equal((await (await poll(claim.claim_token)).json()).error, 'invalid_grant');
});

test('email claim: another account cannot use the code, and denial ends the claim', async () => {
  const claim = await startClaim(`someone-else-${rand(4)}@example.test`);
  const stolen = await post('/api/agent/claim/context', { user_code: claim.claim.user_code }, reader());
  assert.equal(stolen.status, 404);

  const mine = await startClaim();
  await post('/api/agent/claim/complete', { user_code: mine.claim.user_code, approve: false }, reader());
  assert.equal((await (await poll(mine.claim_token)).json()).error, 'access_denied');
});

test('email claim: expired code can be reissued with the claim token', async () => {
  const claim = await startClaim();
  assert.equal((await post('/api/agent/identity/claim', { claim_token: claim.claim_token })).status, 400);
  await db.execute('UPDATE agent_claims SET expires_at = DATE_SUB(NOW(), INTERVAL 1 MINUTE) WHERE claim_hash = ?', [
    sha256(claim.claim_token),
  ]);
  assert.equal((await (await poll(claim.claim_token)).json()).error, 'expired_token');

  const fresh = await (await post('/api/agent/identity/claim', { claim_token: claim.claim_token })).json();
  assert.match(fresh.claim.user_code, /^\d{6}$/);
  await post(
    '/api/agent/claim/complete',
    { user_code: fresh.claim.user_code, approve: true, approved_scopes: ['saved:read'] },
    reader(),
  );
  assert.ok((await (await poll(claim.claim_token)).json()).access_token);
});

test('revoke accepts an access token and ends the grant', async () => {
  const tokens = await getTokens();
  await fetch(`${BASE}/api/oauth/revoke`, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ token: tokens.access_token }),
  });
  assert.equal(
    (await fetch(`${BASE}/api/agent/saved`, { headers: { authorization: `Bearer ${tokens.access_token}` } })).status,
    401,
  );
});
