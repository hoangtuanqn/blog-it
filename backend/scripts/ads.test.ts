import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pickAd } from '../src/services/ads';

const ad = (id: number, keywords: string) => ({ id, keywords, title: '', link: '', image: '' });

test('pickAd prefers keyword matches and falls back to a stable rotation', () => {
  const ads = [ad(1, 'backend, docker'), ad(2, 'tls,security')];
  assert.equal(pickAd(ads, ['Security', 'tls'], 'a')?.id, 2);
  assert.equal(pickAd(ads, ['backend'], 'a')?.id, 1);
  assert.equal(pickAd(ads, ['unknown'], 'slug-x'), pickAd(ads, ['unknown'], 'slug-x'));
  assert.equal(pickAd([], ['tls'], 'a'), null);
});
