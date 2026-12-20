import { Router } from 'express';
import type { RowDataPacket } from 'mysql2';
import db from '~/db';
import { SKILL_CATEGORIES } from '~/config/skillCategories';
import { buildDoc, rankPosts } from '~/services/postSearch';

const LIMIT = 100;

// cùng quy tắc với slugOf trong routes/repos
const slugOf = (name: string) => name.toLowerCase().replace(/[^a-z0-9_-]+/g, '-');

const PAGE_SIZE = 48;
const MAX_ITEMS = 5000;

const lastWeeks = (weekly: unknown) =>
  String(weekly ?? '')
    .split('|')
    .filter(Boolean)
    .map(Number);

/** Trang skill kèm số liệu; skill chưa có số liệu vẫn hiện, lượt cài bằng 0. */
async function cards() {
  const [rows] = await db.query<RowDataPacket[]>(
    `SELECT p.source, p.name, p.category, p.summary, p.detail IS NOT NULL AS vi, p.updated_at AS updatedAt, s.installs, s.weekly, s.official
     FROM skill_pages p LEFT JOIN skills s ON s.source = p.source AND s.name = p.name`,
  );
  return rows.map(({ weekly, ...row }) => {
    const [previous = 0, recent = 0] = lastWeeks(weekly).slice(-2);
    return {
      ...row,
      source: row.source as string,
      name: row.name as string,
      category: row.category as string,
      summary: row.summary as string,
      vi: Boolean(row.vi),
      categoryLabel: SKILL_CATEGORIES[row.category as string] ?? row.category,
      installs: Number(row.installs ?? 0),
      weekly: recent,
      gain: previous ? recent - previous : 0,
      official: Boolean(row.official),
    };
  });
}

type Card = Awaited<ReturnType<typeof cards>>[number];

const SORTS: Record<string, (a: Card, b: Card) => number> = {
  installs: (a, b) => b.installs - a.installs,
  growing: (a, b) => b.gain - a.gain,
};

async function list(q: string, category: string, sort: string, limit: number, vi: boolean) {
  const all = (await cards()).filter((card) => !vi || card.vi);
  let found = category ? all.filter((card) => card.category === category) : all;
  if (q) {
    const key = (card: Card) => `${card.source}/${card.name}`;
    const docs = found.map((card) =>
      buildDoc(key(card), { title: card.name, summary: `${card.summary} ${card.categoryLabel}`, body: card.source }),
    );
    const byKey = new Map(found.map((card) => [key(card), card]));
    found = rankPosts(docs, q).map((id) => byKey.get(id)!);
  }
  // đang tìm mà không chọn kiểu sắp xếp thì giữ thứ tự theo độ liên quan
  const order = SORTS[sort] ?? (q ? undefined : SORTS.installs);
  // bài đã viết tiếng Việt đứng trước
  if (order) found = [...found].sort((a, b) => Number(b.vi) - Number(a.vi) || order(a, b));
  const categories = Object.entries(SKILL_CATEGORIES)
    .map(([key, label]) => ({ key, label, count: all.filter((card) => card.category === key).length }))
    .filter((item) => item.count);
  return { items: found.slice(0, limit), total: found.length, all: all.length, categories };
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
    const text = (name: string) => (typeof req.query[name] === 'string' ? (req.query[name] as string).trim() : '');
    if (text('tab') === 'repos') return res.json({ items: await repos() });
    const limit = Math.min(Number(text('limit')) || PAGE_SIZE, MAX_ITEMS);
    res.json(await list(text('q'), text('category'), text('sort'), limit, text('vi') === '1'));
  } catch (e) {
    next(e);
  }
});

router.get('/:owner/:name', async (req, res, next) => {
  try {
    const { owner, name } = req.params;
    const [[row]] = await db.execute<RowDataPacket[]>(
      `SELECT p.source, p.detail, p.skill_md AS markdown, p.files, p.license, p.path, s.weekly, r.full_name AS repo
       FROM skill_pages p
       LEFT JOIN skills s ON s.source = p.source AND s.name = p.name
       LEFT JOIN repos r ON r.full_name = p.source
       WHERE p.name = ? AND p.source LIKE CONCAT(?, '/%') LIMIT 1`,
      [name, owner.replace(/[%_\\]/g, '\\$&')],
    );
    if (!row) return res.status(404).json({ error: 'Không tìm thấy skill' });
    const all = await cards();
    const card = all.find((item) => item.source === row.source && item.name === name)!;
    const [[stars]] = await db.execute<RowDataPacket[]>(
      'SELECT stars FROM repo_stars WHERE full_name = ? ORDER BY day DESC LIMIT 1',
      [row.source],
    );
    res.json({
      ...card,
      detail: row.detail ? JSON.parse(row.detail) : null,
      markdown: row.markdown,
      files: JSON.parse(row.files),
      license: row.license,
      path: row.path,
      weeks: lastWeeks(row.weekly),
      stars: stars?.stars ?? null,
      repoSlug: row.repo ? slugOf(row.repo as string) : null,
      related: all
        .filter((item) => item !== card && item.category === card.category)
        .sort((a, b) => Number(b.vi) - Number(a.vi) || b.installs - a.installs)
        .slice(0, 3),
    });
  } catch (e) {
    next(e);
  }
});

export default router;
