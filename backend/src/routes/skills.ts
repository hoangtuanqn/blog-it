import { Router } from 'express';
import type { RowDataPacket } from 'mysql2';
import db from '~/db';

const LIMIT = 100;

// cùng quy tắc với slugOf trong routes/repos
const slugOf = (name: string) => name.toLowerCase().replace(/[^a-z0-9_-]+/g, '-');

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

router.get('/', async (_req, res, next) => {
  try {
    res.json({ items: await repos() });
  } catch (e) {
    next(e);
  }
});

export default router;
