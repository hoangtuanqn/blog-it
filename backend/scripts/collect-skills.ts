// Lấy bảng skill từ skills.sh và lưu mốc số sao mỗi ngày. Cron chạy một lần một ngày.
import type { RowDataPacket } from 'mysql2';
import { env } from '~/config/env';
import db from '~/db';
import { fetchBatch } from '~/services/repoRefresh';
import { parseSkills } from '~/services/skillsSh';

const BATCH = 50;
const TIMEOUT_MS = 60 * 1000;
// ít hơn mức này là trang đọc thiếu, giữ dữ liệu cũ
const MIN_SKILLS = 100;

const log = (message: string) => console.log(`${new Date().toISOString()} [skills] ${message}`);

async function saveSkills() {
  const res = await fetch('https://www.skills.sh/', { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!res.ok) throw new Error(`skills.sh lỗi ${res.status}`);
  const skills = parseSkills(await res.text());
  if (skills.length < MIN_SKILLS) throw new Error(`skills.sh chỉ đọc được ${skills.length} skill`);
  await db.query(
    `INSERT INTO skills (source, name, installs, weekly, official, seen_on) VALUES ?
     ON DUPLICATE KEY UPDATE installs = VALUES(installs), weekly = VALUES(weekly), official = VALUES(official),
     seen_on = VALUES(seen_on)`,
    [skills.map((s) => [s.source, s.name, s.installs, s.weekly.join('|'), s.official, new Date()])],
  );
  log(`lưu ${skills.length} skill`);
}

async function saveStars(token: string) {
  // repo trong Kho repo đã được cron refresh-repos cập nhật số sao, khỏi gọi GitHub lần nữa
  await db.query(
    `INSERT INTO repo_stars (full_name, day, stars) SELECT full_name, CURDATE(), stars FROM repos
     ON DUPLICATE KEY UPDATE stars = VALUES(stars)`,
  );
  const [rows] = await db.query<RowDataPacket[]>(
    'SELECT DISTINCT source FROM skills WHERE source NOT IN (SELECT full_name FROM repos)',
  );
  let failed = 0;
  for (let i = 0; i < rows.length; i += BATCH) {
    const query = rows
      .slice(i, i + BATCH)
      .map((row, j) => {
        const [owner, name] = (row.source as string).split('/');
        return `r${j}: repository(owner: ${JSON.stringify(owner)}, name: ${JSON.stringify(name)}) { nameWithOwner stargazerCount }`;
      })
      .join('\n');
    const { data, error } = await fetchBatch<{ nameWithOwner: string; stargazerCount: number } | null>(
      `{ ${query} }`,
      token,
    );
    if (!data) {
      failed++;
      log(String(error));
      continue;
    }
    const stars = Object.values(data).flatMap((repo) =>
      repo ? [[repo.nameWithOwner, new Date(), repo.stargazerCount]] : [],
    );
    if (stars.length) {
      await db.query(
        'INSERT INTO repo_stars (full_name, day, stars) VALUES ? ON DUPLICATE KEY UPDATE stars = VALUES(stars)',
        [stars],
      );
    }
  }
  log(`lưu mốc sao, ${failed} lô lỗi`);
  if (failed) process.exitCode = 1;
}

async function main() {
  if (!env.githubToken) throw new Error('Thiếu GITHUB_TOKEN trong .env');
  // skills.sh hỏng thì vẫn phải lưu mốc sao, thiếu một ngày là không dựng lại được
  await saveSkills().catch((e) => {
    log((e as Error).message);
    process.exitCode = 1;
  });
  await saveStars(env.githubToken);
}

main()
  .catch((e) => {
    log(`lỗi: ${(e as Error).message}`);
    process.exitCode = 1;
  })
  .finally(() => db.end());
