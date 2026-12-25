import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseFbPostInput } from '../src/services/fbPost';

const error = (raw: Record<string, unknown>) => 'error' in parseFbPostInput({ title: 'A', body: 'x', ...raw });

test('accepts a youtube description and normalises line endings', () => {
  const input = parseFbPostInput({
    title: ' A ',
    mode: 'youtube',
    post_slug: 'a-b',
    body: 'x\r\n#tuanitz #MstSoftware',
  });
  assert.deepEqual(input, {
    title: 'A',
    mode: 'youtube',
    post_slug: 'a-b',
    body: 'x\n#tuanitz #MstSoftware',
    first_comment: '',
  });
});

test('video posts must carry both brand hashtags, personal posts need not', () => {
  assert.ok(!error({ mode: 'personal' }));
  assert.ok(error({ mode: 'tiktok', body: 'x #tuanitz' }));
  assert.ok(error({ mode: 'youtube', body: 'x #tuanitzz #mstsoftware' }));
  assert.ok(!error({ mode: 'youtube', body: 'x #tuanitz #mstsoftware', first_comment: 'c' }));
});

test('rejects removed group mode, empty body and unsafe slug', () => {
  assert.ok(error({ mode: 'group' }));
  assert.ok(error({ mode: 'personal', body: ' ' }));
  assert.ok(error({ mode: 'personal', post_slug: '../x' }));
  assert.ok('error' in parseFbPostInput(undefined));
});

test('enforces platform limits', () => {
  assert.ok(!error({ mode: 'tiktok', body: 'C# thì không phải hashtag #a #b #c #tuanitz #mstsoftware' }));
  assert.ok(error({ mode: 'tiktok', body: '#a #b #c #lậptrình #tuanitz #mstsoftware' }));
  assert.ok(error({ mode: 'tiktok', body: 'x'.repeat(2201) }));
  assert.ok(error({ mode: 'youtube', body: 'x'.repeat(5001) }));
  assert.ok(error({ mode: 'youtube', title: 'x'.repeat(101) }));
  assert.ok(error({ mode: 'youtube', body: 'a -> b' }));
});
