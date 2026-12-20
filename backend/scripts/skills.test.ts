import assert from 'node:assert/strict';
import { test } from 'node:test';
import { contentFiles, folderFiles, installCommand, label, slugOf } from '../src/services/library';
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

test('lệnh cài và đường dẫn theo từng loại', () => {
  assert.equal(slugOf('agents', 'accessibility/tester.md'), 'accessibility/tester');
  assert.equal(slugOf('sandbox', 'cloudflare/QUICKSTART.md'), 'cloudflare/QUICKSTART.md');
  assert.equal(
    installCommand('skills', 'development/x'),
    'npx claude-code-templates@latest --skill development/x --yes',
  );
  assert.equal(installCommand('plugins', 'design/x', 'npx cho-san'), 'npx cho-san');
  assert.equal(installCommand('sandbox', 'a/b.md'), '');
});

test('chọn file nội dung và ẩn skill có giấy phép riêng', () => {
  const tree = new Set(['cli-tool/components/plugins/a/.claude-plugin/plugin.json']);
  assert.equal(contentFiles('plugins', 'a', tree), 'cli-tool/components/plugins/a/.claude-plugin/plugin.json');
  assert.equal(contentFiles('templates', 'common', tree), undefined);
  assert.equal(label('ai-research'), 'AI Research');
});

test('danh sách file chỉ có ở mục là thư mục và bỏ file nhị phân', () => {
  const tree = [
    'cli-tool/components/skills/a/SKILL.md',
    'cli-tool/components/skills/a/img.png',
    'cli-tool/components/skills/a/ref/x.md',
    'cli-tool/components/skills/ab/SKILL.md',
  ];
  assert.deepEqual(folderFiles('skills', 'a', tree[0], tree), ['SKILL.md', 'ref/x.md']);
  assert.deepEqual(folderFiles('agents', 'x/y', 'cli-tool/components/agents/x/y.md', tree), []);
});
