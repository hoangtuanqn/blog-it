import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { env } from '../src/config/env';
import { pingIndexNow } from '../src/services/indexNow';

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

function load(key: string, production: boolean) {
  Object.assign(env, { indexNowKey: key, isProduction: production, siteUrl: 'https://tuanitz.com' });
  return pingIndexNow;
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 20));

test('does nothing without a key or outside production', async () => {
  let calls = 0;
  globalThis.fetch = (async () => {
    calls++;
    return new Response();
  }) as typeof fetch;
  load('', true)(['a']);
  load('k1', false)(['a']);
  await settle();
  assert.equal(calls, 0);
});

test('posts the IndexNow payload', async () => {
  let sent: { url: string; body: Record<string, unknown> } | undefined;
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    sent = { url, body: JSON.parse(String(init.body)) };
    return new Response();
  }) as typeof fetch;
  load('k2', true)(['bai-1', 'bai-2']);
  await settle();
  assert.equal(sent?.url, 'https://api.indexnow.org/indexnow');
  assert.deepEqual(sent?.body, {
    host: 'tuanitz.com',
    key: 'k2',
    keyLocation: 'https://tuanitz.com/k2.txt',
    urlList: ['https://tuanitz.com/bai-1', 'https://tuanitz.com/bai-2'],
  });
});

test('swallows network errors and bad statuses', async () => {
  const ping = load('k3', true);
  globalThis.fetch = (async () => {
    throw new Error('boom');
  }) as typeof fetch;
  assert.doesNotThrow(() => ping(['a']));
  globalThis.fetch = (async () => new Response('', { status: 500 })) as typeof fetch;
  assert.doesNotThrow(() => ping(['a']));
  await settle();
});
