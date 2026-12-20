import assert from 'node:assert/strict';
import { mock, test } from 'node:test';
import db from '../src/db';
import { saveRepos } from '../src/services/repoRefresh';

const list = Array.from({ length: 30 }, (_, i): [string, string] => [`o/r${i}`, 'llm']);
const wait = async () => {};
const blocked = () => new Response('secondary rate limit', { status: 403 });
const ok = () => Response.json({ data: {} });

function fakeGitHub(...replies: (() => Response)[]) {
  mock.method(db, 'query', async () => [[]]);
  return mock.method(globalThis, 'fetch', async () => (replies.shift() ?? ok)());
}

test('403 tạm thời thì thử lại', async () => {
  const fetch = fakeGitHub(blocked);
  assert.deepEqual((await saveRepos(list, 't', wait)).errors, []);
  assert.equal(fetch.mock.callCount(), 3);
});

test('lô lỗi hẳn không chặn lô sau', async () => {
  const fetch = fakeGitHub(blocked, blocked, blocked);
  const { errors } = await saveRepos(list, 't', wait);
  assert.equal(errors.length, 1);
  assert.match(errors[0], /lô 1: .*403: secondary rate limit/);
  assert.equal(fetch.mock.callCount(), 4);
});

test('401 thì dừng ngay', async () => {
  const fetch = fakeGitHub(() => new Response('Bad credentials', { status: 401 }));
  assert.equal((await saveRepos(list, 't', wait)).errors.length, 1);
  assert.equal(fetch.mock.callCount(), 1);
});
