import assert from 'node:assert/strict';
import test from 'node:test';
import { chunkPost, normalize } from '~/services/aiIndex';
import { costOf } from '~/services/aiUsage';
import { rerank } from '~/services/needRerank';
import { fuse, normalizeQuery } from '~/services/needSearch';

test('splits at H2 and ignores headings inside code blocks', () => {
  const chunks = chunkPost('Bài', 'mở bài\r\n## Một\n```md\n## không phải\n```\n## Hai\nhết');
  assert.deepEqual(
    chunks.map((chunk) => chunk.heading),
    ['', 'Một', 'Hai'],
  );
  assert.match(chunks[1].text, /## không phải/);
});

test('long sections are cut into pieces that keep the title', () => {
  const chunks = chunkPost('Bài', 'x'.repeat(13_000));
  assert.equal(chunks.length, 3);
  assert.ok(chunks.every((chunk) => chunk.text.startsWith('Bài\n')));
});

test('fusion favours posts ranked well by several sources', () => {
  assert.equal(
    fuse([
      ['a', 'b'],
      ['b', 'c'],
      ['b', 'a'],
    ])[0],
    'b',
  );
});

test('vectors are unit length and queries are normalised', () => {
  assert.deepEqual([...normalize([3, 4])], [...Float32Array.from([0.6, 0.8])]);
  assert.equal(normalizeQuery('  Trừ   TIỀN '), 'trừ tiền');
});

test('rerank drops invented and repeated picks', async () => {
  const picks = [
    { index: 0, reason: 'a' },
    { index: 9, reason: 'b' },
    { index: 0, reason: 'c' },
  ];
  const client = {
    messages: {
      create: async () => ({ stop_reason: 'end_turn', content: [{ type: 'text', text: JSON.stringify({ picks }) }] }),
    },
  };
  const candidate = { title: 't', card: '', excludes: '', heading: '' };
  assert.deepEqual(await rerank('q', [candidate], client as never), [{ index: 0, reason: 'a' }]);
});

test('cost follows the price table', () => {
  assert.equal(costOf('claude-haiku-5-5', 1_000_000, 1_000_000).toFixed(2), '0.60');
});
