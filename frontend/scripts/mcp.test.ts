import assert from 'node:assert/strict';
import { test } from 'node:test';

const BASE = process.env.MCP_BASE_URL ?? 'http://localhost:3000';
const HEADERS = { 'content-type': 'application/json', accept: 'application/json, text/event-stream' };

const rpc = (method: string, params?: object, id = 1) =>
  fetch(`${BASE}/mcp`, {
    method: 'POST',
    headers: HEADERS,
    body: JSON.stringify({ jsonrpc: '2.0', id, method, params }),
  });

test('initialize returns server info', async () => {
  const body = await (
    await rpc('initialize', {
      protocolVersion: '2025-06-18',
      capabilities: {},
      clientInfo: { name: 'test', version: '1' },
    })
  ).json();
  assert.equal(body.result.serverInfo.name, 'tuanitz-blog');
});

test('tools/list exposes the read-only tools', async () => {
  const body = await (await rpc('tools/list')).json();
  const names = body.result.tools.map((tool: { name: string }) => tool.name).sort();
  assert.deepEqual(names, ['get_post', 'list_tags', 'my_saved_posts', 'search_posts']);
});

test('search_posts returns posts', async () => {
  const body = await (await rpc('tools/call', { name: 'search_posts', arguments: { limit: 1 } })).json();
  assert.ok(JSON.parse(body.result.content[0].text).posts.length >= 1);
});

test('get_post on unknown slug is an error result', async () => {
  const body = await (await rpc('tools/call', { name: 'get_post', arguments: { slug: 'khong-ton-tai' } })).json();
  assert.equal(body.result.isError, true);
});

test('limit above the maximum is rejected', async () => {
  const body = await (await rpc('tools/call', { name: 'search_posts', arguments: { limit: 500 } })).json();
  assert.ok(body.error || body.result.isError);
});

test('GET is 405', async () => {
  assert.equal((await fetch(`${BASE}/mcp`)).status, 405);
});

test('oversized body is 413', async () => {
  const res = await fetch(`${BASE}/mcp`, { method: 'POST', headers: HEADERS, body: 'x'.repeat(20_000) });
  assert.equal(res.status, 413);
});

test('invalid JSON is 400', async () => {
  const res = await fetch(`${BASE}/mcp`, { method: 'POST', headers: HEADERS, body: '{oops' });
  assert.equal(res.status, 400);
});

test('requests over the rate limit get 429', async () => {
  const headers = { ...HEADERS, 'x-real-ip': `203.0.113.${Math.floor(Math.random() * 250)}` };
  const body = JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' });
  const statuses: number[] = [];
  for (let i = 0; i < 70; i++) statuses.push((await fetch(`${BASE}/mcp`, { method: 'POST', headers, body })).status);
  assert.ok(statuses.includes(429));
});

test('agent search returns markdown with the required heading', async () => {
  const res = await fetch(`${BASE}/.well-known/search?q=oauth`);
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type') ?? '', /text\/markdown/);
  assert.match(await res.text(), /^# Search results for: "oauth"/);
});

test('agent search rejects an empty query', async () => {
  assert.equal((await fetch(`${BASE}/.well-known/search`)).status, 400);
});

test('poppy manifest is served and names the same domain as the oauth issuer', async () => {
  const poppy = await (await fetch(`${BASE}/.well-known/poppy.json`)).json();
  assert.equal(poppy.organization.domain, 'tuanitz.com');
  const resource = await (await fetch(`${BASE}/.well-known/oauth-protected-resource`)).json();
  assert.equal(resource.resource, `https://${poppy.organization.domain}`);
});

test('personal tool without a token is 401 with a resource_metadata challenge', async () => {
  const res = await rpc('tools/call', { name: 'my_saved_posts', arguments: {} });
  assert.equal(res.status, 401);
  assert.match(res.headers.get('www-authenticate') ?? '', /resource_metadata=".*oauth-protected-resource"/);
});

test('oauth metadata is published and consistent', async () => {
  const server = await (await fetch(`${BASE}/.well-known/oauth-authorization-server`)).json();
  const resource = await (await fetch(`${BASE}/.well-known/oauth-protected-resource`)).json();
  assert.deepEqual(server.code_challenge_methods_supported, ['S256']);
  assert.ok(server.grant_types_supported.includes('refresh_token'));
  assert.deepEqual(resource.authorization_servers, [server.issuer]);
  assert.ok((await (await fetch(`${BASE}/auth.md`)).text()).startsWith('# auth.md'));
});
