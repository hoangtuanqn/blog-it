import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pickNewRepos } from '../src/services/newRepos';

const repo = (full_name: string, stargazers_count: number) => ({
  full_name,
  stargazers_count,
  description: null,
  created_at: '2026-12-01T00:00:00Z',
});

test('bỏ repo đã có và repo trùng, xếp theo sao', () => {
  const items = pickNewRepos([repo('a/x', 10), repo('b/y', 30), repo('b/y', 30), repo('C/Z', 99)], ['c/z']);
  assert.deepEqual(
    items.map((item) => item.name),
    ['b/y', 'a/x'],
  );
});
