import assert from 'node:assert/strict';
import { test } from 'node:test';
import { guessCategory, skillDescription, skillInputErrors, skillLicense } from '../src/services/skillPage';
import { parseSkills } from '../src/services/skillsSh';

const page = (skills: object[]) =>
  `<script>self.__next_f.push([1,${JSON.stringify(`x:{"initialSkills":${JSON.stringify(skills)},"a":[1]}`)}])</script>`;

test('đọc skill và bỏ nguồn không phải repo GitHub', () => {
  const skills = parseSkills(
    page([
      { source: 'vercel-labs/skills', name: 'find-skills', installs: 10, weeklyInstalls: [1, 2], isOfficial: true },
      { source: 'spam.surge.sh', name: 'react', installs: 99 },
    ]),
  );
  assert.deepEqual(skills, [
    { source: 'vercel-labs/skills', name: 'find-skills', installs: 10, weekly: [1, 2], official: true },
  ]);
});

test('trang đổi cấu trúc thì báo lỗi', () => assert.throws(() => parseSkills('<html></html>'), /cấu trúc/));

test('chỉ cho đăng nguyên văn khi giấy phép rõ ràng', () => {
  const declared = '---\nname: x\nlicense: MIT\n---\nbody';
  assert.equal(skillLicense(null, declared, ''), 'MIT');
  assert.equal(skillLicense(null, 'body', 'Apache-2.0'), 'Apache-2.0');
  assert.equal(skillLicense(null, 'body', 'NOASSERTION'), '');
  assert.equal(skillLicense('All rights reserved', declared, 'MIT'), '');
});

test('trang skill thiếu nội dung thì báo lỗi', () => assert.ok(skillInputErrors({ name: 'x' }).length >= 5));

test('đọc mô tả nhiều dòng và đoán nhóm', () => {
  assert.equal(
    skillDescription('---\nname: a\ndescription: >\n  Dòng một\n  dòng hai\nlicense: MIT\n---'),
    'Dòng một dòng hai',
  );
  assert.equal(skillDescription('---\ndescription: "Một: hai"\n---'), 'Một: hai');
  assert.equal(skillDescription('không có frontmatter'), '');
  assert.equal(guessCategory('playwright-cli'), 'browser');
  assert.equal(guessCategory('weather'), 'other');
});
