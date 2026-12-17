import assert from 'node:assert/strict';
import { test } from 'node:test';
import { adCount, pickAds } from '../src/services/ads';

const ad = (id: number, link: string, keywords: string) => ({ id, link, keywords, title: '', image: '' });

test('pickAds ranks by keywords and never repeats a product', () => {
  const ads = [ad(1, 'vps', 'backend'), ad(2, 'vps', 'backend'), ad(3, 'tls', 'tls,security'), ad(4, 'ai', 'ai')];
  const picked = pickAds(ads, ['Security', 'tls', 'backend'], 'a', 2);
  assert.deepEqual(
    picked.map((item) => item.link),
    ['tls', 'vps'],
  );
  assert.deepEqual(pickAds(ads, ['x'], 'slug', 2), pickAds(ads, ['x'], 'slug', 2));
  assert.equal(pickAds(ads, [], 'a', 9).length, 3);
  assert.deepEqual(pickAds([], ['tls'], 'a', 2), []);
});

test('only long posts get a second banner', () => {
  assert.equal(adCount('ngắn'), 1);
  assert.equal(adCount('từ '.repeat(1500)), 2);
});
