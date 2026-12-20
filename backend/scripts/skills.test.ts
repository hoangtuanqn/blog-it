import assert from 'node:assert/strict';
import { test } from 'node:test';
import { foldBundles, parseSkills } from '../src/services/skillsSh';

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

test('skill cùng bộ chỉ giữ một dòng', () => {
  const rows = [
    { source: 'a/b', weekly: 100 },
    { source: 'a/b', weekly: 95 },
    { source: 'a/b', weekly: 10 },
    { source: 'c/d', weekly: 100 },
  ];
  assert.deepEqual(foldBundles(rows), [rows[0], rows[2], rows[3]]);
});
