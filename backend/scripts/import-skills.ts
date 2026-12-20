// Thêm hoặc cập nhật trang skill:  npx tsx scripts/import-skills.ts <file.json>
import fs from 'node:fs/promises';
import { env } from '~/config/env';
import db from '~/db';
import { skillInputErrors, skillLicense, type SkillInput } from '~/services/skillPage';

const token = env.githubToken;
const file = process.argv[2];

async function github(path: string, raw = false) {
  const res = await fetch(`https://api.github.com/repos/${path}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      'User-Agent': 'repo-import',
      Accept: raw ? 'application/vnd.github.raw' : 'application/vnd.github+json',
    },
  });
  if (!res.ok) throw new Error(`GitHub ${res.status}: ${path}`);
  return raw ? res.text() : res.json();
}

async function main() {
  if (!token || !file) throw new Error('Cần GITHUB_TOKEN trong .env và đường dẫn file JSON');
  const skills = JSON.parse(await fs.readFile(file, 'utf8')) as SkillInput[];
  const errors = skills.flatMap((skill) => skillInputErrors(skill).map((error) => `${skill.name}: ${error}`));
  if (errors.length) throw new Error(`Chưa ghi gì vào DB:\n${errors.join('\n')}`);

  for (const skill of skills) {
    const folder = skill.path.replace(/SKILL\.md$/, '');
    const markdown = ((await github(`${skill.source}/contents/${skill.path}`, true)) as string).replace(/\r\n/g, '\n');
    const tree = (await github(`${skill.source}/git/trees/HEAD?recursive=1`)) as {
      tree: { path: string; type: string }[];
    };
    const files = tree.tree
      .filter((entry) => entry.type === 'blob' && entry.path.startsWith(folder))
      .map((entry) => entry.path.slice(folder.length));
    const own = folder && files.find((name) => /^LICENSE[^/]*$/i.test(name));
    const folderLicense = own ? ((await github(`${skill.source}/contents/${folder}${own}`, true)) as string) : null;
    const repo = (await github(skill.source)) as { license: { spdx_id: string } | null };
    const license = skillLicense(folderLicense, markdown, repo.license?.spdx_id ?? '');
    await db.query(
      `INSERT INTO skill_pages (source, name, category, summary, detail, skill_md, files, license, path)
       VALUES (?,?,?,?,?,?,?,?,?)
       ON DUPLICATE KEY UPDATE category = VALUES(category), summary = VALUES(summary), detail = VALUES(detail),
       skill_md = VALUES(skill_md), files = VALUES(files), license = VALUES(license), path = VALUES(path)`,
      [
        skill.source,
        skill.name,
        skill.category,
        skill.summary,
        JSON.stringify(skill.detail),
        license ? markdown : null,
        JSON.stringify(files),
        license,
        skill.path,
      ],
    );
    console.log(`${skill.name}: ${files.length} file, giấy phép ${license || 'không rõ, chỉ dẫn link'}`);
  }
}

main()
  .catch((e) => {
    console.error((e as Error).message);
    process.exitCode = 1;
  })
  .finally(() => db.end());
