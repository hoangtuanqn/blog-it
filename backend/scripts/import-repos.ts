// GITHUB_TOKEN=$(gh auth token) npx tsx scripts/import-repos.ts <names.json>
// names.json: [["owner/name", "category"], ...]. Chạy lại được: cập nhật số sao, giữ nguyên tóm tắt.
import fs from 'node:fs/promises';
import db from '../src/db';
import { saveRepos } from '../src/services/repoRefresh';

const token = process.env.GITHUB_TOKEN;
const file = process.argv[2];
if (!token || !file) throw new Error('Cần GITHUB_TOKEN và đường dẫn file JSON');

const NAME = /^[\w.-]+\/[\w.-]+$/;

async function main() {
  const list = (JSON.parse(await fs.readFile(file, 'utf8')) as [string, string][]).filter(([n]) => NAME.test(n));
  console.log(`Đã lưu ${await saveRepos(list, token!)}/${list.length} repo`);
}

main().finally(() => db.end());
