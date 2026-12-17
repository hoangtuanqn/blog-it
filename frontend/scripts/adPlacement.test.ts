import assert from 'node:assert/strict';
import { test } from 'node:test';
import { placeAds } from '../src/lib/adPlacement.ts';

test('spreads banners over the article', () => {
  assert.deepEqual(placeAds([10, 10, 10, 10, 10, 10], 2), [2, 4]);
  assert.deepEqual(placeAds([10, 10, 10, 10], 1), [2]);
  assert.deepEqual(placeAds([50], 2), [1, 1]);
  assert.deepEqual(placeAds([10, 10], 2), [1, 2]);
});
