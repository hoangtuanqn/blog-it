import { Router } from 'express';
import type { RowDataPacket } from 'mysql2';
import db from '~/db';
import { foldBundles } from '~/services/skillsSh';

const LIMIT = 100;
// skill rơi khỏi bảng skills.sh quá số ngày này thì thôi hiện
const FRESH_DAYS = 3;

// cùng quy tắc với slugOf trong routes/repos
const slugOf = (name: string) => name.toLowerCase().replace(/[^a-z0-9_-]+/g, '-');

async function skills(growing: boolean) {
  const [rows] = await db.query<RowDataPacket[]>(
    `SELECT s.source, s.name, s.installs, s.weekly, s.official, r.full_name AS repo, r.summary
     FROM skills s LEFT JOIN repos r ON r.full_name = s.source
     WHERE s.seen_on >= DATE_SUB(CURDATE(), INTERVAL ? DAY) ORDER BY s.installs DESC`,
    [FRESH_DAYS],
  );
  const items = rows.map(({ weekly, repo, ...row }) => {
    const [previous = 0, recent = 0] = String(weekly).split('|').slice(-2).map(Number);
    return {
      ...row,
      official: Boolean(row.official),
      weekly: recent,
      // tuần đầu ra mắt chưa có gì để so
      gain: previous ? recent - previous : 0,
      repoSlug: repo ? slugOf(repo as string) : null,
    };
  });
  const sorted = growing ? items.filter((s) => s.gain > 0).sort((a, b) => b.gain - a.gain) : items;
  return foldBundles(sorted as ((typeof sorted)[number] & { source: string })[]).slice(0, LIMIT);
}

/** Số sao tăng so với mốc cũ nhất trong 7 ngày gần đây; cần ít nhất hai ngày dữ liệu. */
async function repos() {
  const [rows] = await db.query<RowDataPacket[]>(
    `SELECT n.full_name AS source, n.stars, n.stars - o.stars AS gain, DATEDIFF(n.day, o.day) AS days,
       r.full_name AS repo, r.summary
     FROM repo_stars n
     JOIN repo_stars o ON o.full_name = n.full_name AND o.day = (
       SELECT MIN(day) FROM repo_stars WHERE full_name = n.full_name AND day >= DATE_SUB(n.day, INTERVAL 7 DAY))
     LEFT JOIN repos r ON r.full_name = n.full_name
     WHERE n.day = (SELECT MAX(day) FROM repo_stars) AND n.stars > o.stars
     ORDER BY gain DESC LIMIT ?`,
    [LIMIT],
  );
  return rows.map(({ repo, ...row }) => ({ ...row, repoSlug: repo ? slugOf(repo as string) : null }));
}

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const { tab } = req.query;
    res.json({ items: tab === 'repos' ? await repos() : await skills(tab === 'growing') });
  } catch (e) {
    next(e);
  }
});

export default router;
