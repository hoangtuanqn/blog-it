import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fbPlain } from './facebook.ts';

test('personal copy strips markup but keeps text, code lines, lists and hashtags', () => {
  const md = '## 1. Tiêu đề\n\nĐoạn **đậm** và `code()`.\n\n```go\nif err != nil {\n}\n```\n\n- một\n#golang\n';
  assert.equal(fbPlain(md), '1. Tiêu đề\n\nĐoạn đậm và code().\n\nif err != nil {\n}\n\n- một\n#golang\n');
});
