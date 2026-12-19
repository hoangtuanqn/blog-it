import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readmeBadges } from '../src/services/repoBadges';

test('chỉ lấy badge https, bỏ ảnh thường và trùng', () => {
  const readme = [
    '[![npm](https://img.shields.io/npm/v/x.svg)](https://npmjs.com/x)',
    '<a href="#"><img alt="CI" src="https://github.com/a/b/actions/workflows/ci.yml/badge.svg?x=1&amp;y=2"></a>',
    '![logo](https://example.com/logo.png) ![rel](./badge.svg) ![http](http://img.shields.io/a)',
    '![npm](https://img.shields.io/npm/v/x.svg)',
  ].join('\n');
  assert.deepEqual(readmeBadges(readme), [
    { src: 'https://img.shields.io/npm/v/x.svg', alt: 'npm' },
    { src: 'https://github.com/a/b/actions/workflows/ci.yml/badge.svg?x=1&y=2', alt: 'CI' },
  ]);
});
