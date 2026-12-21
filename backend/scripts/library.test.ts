import assert from 'node:assert/strict';
import { matchSlugs, parseSkillPage } from '~/services/skillDirectory';
import { test } from 'node:test';
import { frontmatter, isRestricted, skillGroup } from '~/services/library';

test('đọc frontmatter: một dòng, ngoặc kép, khối nhiều dòng', () => {
  assert.deepEqual(frontmatter('---\nname: a\ndescription: "Say \\"hi\\""\n---\nbody'), {
    name: 'a',
    description: 'Say "hi"',
  });
  assert.equal(frontmatter('---\ndescription: >-\n  one\n  two\n\n  three\nname: b\n---').description, 'one two three');
  assert.equal(frontmatter("---\ndescription: 'x: y'\n  z\n---").description, "'x: y' z");
  assert.deepEqual(frontmatter('no frontmatter'), { name: '', description: '' });
});

test('chỉ giấy phép riêng mới bị chặn chép', () => {
  assert.equal(isRestricted('© 2025 Acme. All rights reserved.'), true);
  assert.equal(isRestricted('Apache License\nVersion 2.0 ... proprietary'), false);
});

test('gộp danh mục: theo danh mục gốc, theo tên khi danh mục là nguồn, lạ thì giữ', () => {
  assert.equal(skillGroup('sales'), 'kinh-doanh');
  assert.equal(skillGroup('copilot', 'codeql'), 'bao-mat');
  assert.equal(skillGroup('copilot', 'react18-string-refs'), 'lap-trinh');
  assert.equal(skillGroup('new-source'), 'new-source');
  assert.equal(skillGroup(''), '');
  assert.equal(skillGroup('bao-mat'), 'bao-mat');
});

test('đọc repo gốc từ trang skill và khớp tên thư mục với slug còn thiếu', () => {
  const html =
    '"codeRepository":"https://github.com/a.b/c" <a href="https://github.com/a.b/c/blob/main/LICENSE">' +
    '<a href="https://github.com/a.b/c/blob/master/skills/x%20y/SKILL.md">';
  assert.deepEqual(parseSkillPage(html), { repo: 'a.b/c', branch: 'master', dir: 'skills/x y' });
  assert.equal(parseSkillPage('<p>none</p>'), null);
  const missing = new Set(['pdf', 'pdf-acme', 'pdf-acme-2', 'deep-code-review']);
  assert.deepEqual(matchSlugs('PDF', 'Acme', missing), ['pdf-acme', 'pdf-acme-2', 'pdf']);
  assert.deepEqual(matchSlugs('docx', 'other', missing), []);
  assert.deepEqual(matchSlugs('deep_code_review', 'other', missing), ['deep-code-review']);
});
