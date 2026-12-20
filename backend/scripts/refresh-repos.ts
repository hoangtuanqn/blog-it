// Cập nhật số liệu Kho repo, cron trên VPS chạy 5 giờ một lần:
//   0 */5 * * * cd ~/blog-it/backend && flock -n ~/blog-it/repos.lock node dist/scripts/refresh-repos.js >> ~/blog-it/repos.log 2>&1
import type { RowDataPacket } from 'mysql2';
import { env } from '~/config/env';
import db from '~/db';
import { saveRepos } from '~/services/repoRefresh';

const log = (message: string) => console.log(`${new Date().toISOString()} [repos] ${message}`);

async function main() {
  if (!env.githubToken) throw new Error('Thiếu GITHUB_TOKEN trong .env');
  const [rows] = await db.query<RowDataPacket[]>('SELECT full_name, category FROM repos');
  log(`bắt đầu ${rows.length} repo`);
  const { saved, errors } = await saveRepos(
    rows.map((row) => [row.full_name, row.category]),
    env.githubToken,
  );
  errors.forEach(log);
  log(`cập nhật ${saved}/${rows.length} repo, ${errors.length} lô lỗi`);
  if (errors.length) process.exitCode = 1;
}

main()
  .catch((e) => {
    log(`cập nhật lỗi: ${(e as Error).message}`);
    process.exitCode = 1;
  })
  .finally(() => db.end());
