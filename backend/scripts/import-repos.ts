// Thêm hoặc cập nhật repo trong Kho repo. Quy trình và định dạng file: .claude/skills/repo-add/SKILL.md
//   local: npx tsx scripts/import-repos.ts repos.json
//   VPS:   node dist/scripts/import-repos.js repos.json
import fs from 'node:fs/promises';
import { env } from '../src/config/env';
import db from '../src/db';
import { repoInputErrors, type RepoInput } from '../src/services/repoInput';
import { saveRepos } from '../src/services/repoRefresh';

const token = env.githubToken;
const file = process.argv[2];
if (!token || !file) throw new Error('Cần GITHUB_TOKEN trong .env và đường dẫn file JSON');

async function main() {
  const repos = JSON.parse(await fs.readFile(file, 'utf8')) as RepoInput[];
  const errors = repos.flatMap((repo) => repoInputErrors(repo).map((error) => `${repo.name}: ${error}`));
  if (errors.length) throw new Error(`Chưa ghi gì vào DB:\n${errors.join('\n')}`);

  const { saved, errors: failed } = await saveRepos(
    repos.map((repo) => [repo.name, repo.category]),
    token!,
  );
  for (const repo of repos) {
    await db.query('UPDATE repos SET category = ?, summary = ?, tags = ?, detail = ? WHERE full_name = ?', [
      repo.category,
      repo.summary,
      repo.tags.join(','),
      JSON.stringify(repo.detail),
      repo.name,
    ]);
  }
  if (failed.length) {
    console.error(failed.join('\n'));
    process.exitCode = 1;
  }
  console.log(`Đã lưu ${saved}/${repos.length} repo (repo không có trên GitHub bị bỏ qua)`);
}

main().finally(() => db.end());
