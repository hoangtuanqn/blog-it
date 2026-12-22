import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fbHtml, fbPlain } from './facebook.ts';

const md = '## 1. Tiêu đề\n\nĐoạn **đậm** và `code()`.\n\n```go\nif err != nil {\n}\n```\n\n- một\n- hai\n';

test('group copy keeps headings, bold, inline code, code blocks and lists', () => {
  const html = fbHtml(md);
  for (const tag of ['<h2>', '<strong>đậm</strong>', '<code>code()</code>', '<code>if err != nil {</code>', '<ul>']) {
    assert.ok(html.includes(tag), tag);
  }
});

test('code blocks become one inline <code> per line with indentation kept', () => {
  const html = fbHtml('```go\nif ok {\n    run()\n}\n```');
  assert.ok(
    html.includes('<p><code>if ok {</code><br><code>&nbsp;&nbsp;&nbsp;&nbsp;run()</code><br><code>}</code></p>'),
  );
  assert.ok(!html.includes('<pre>'));
});

test('raw html typed by the author is escaped', () => {
  assert.ok(!fbHtml('<script>x</script>').includes('<script>'));
});

test('personal copy strips markup but keeps text, code lines and lists', () => {
  assert.equal(fbPlain(md), '1. Tiêu đề\n\nĐoạn đậm và code().\n\nif err != nil {\n}\n\n- một\n- hai\n');
});
