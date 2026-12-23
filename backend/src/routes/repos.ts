import { Router } from 'express';
import type { RowDataPacket } from 'mysql2';
import { REPO_GROUPS, REPO_PAGE_SIZE } from '~/config/repoCategories';
import { SEARCH } from '~/config/search';
import { findHandler } from '~/controllers/itemFind';
import db from '~/db';
import { rankPosts } from '~/services/postSearch';
import { repoDocs } from '~/services/searchIndex';

type Sort = (a: RowDataPacket, b: RowDataPacket) => number;

// ngày ISO cùng định dạng nên so chuỗi là đủ
const SORTS: Record<string, Sort> = {
  stars: (a, b) => b.stars - a.stars,
  updated: (a, b) => b.pushedAt.localeCompare(a.pushedAt),
  created: (a, b) => b.bornAt.localeCompare(a.bornAt),
  name: (a, b) => a.name.split('/')[1].localeCompare(b.name.split('/')[1]),
};

let cache: { at: number; rows: Promise<RowDataPacket[]> } | undefined;

// danh sách hầu như không đổi, khỏi đọc cả bảng ở mỗi lần bấm "Tải thêm"
function loadRepos() {
  if (cache && Date.now() - cache.at < SEARCH.indexTtlMs) return cache.rows;
  const rows = db
    .query<RowDataPacket[]>(
      `SELECT full_name AS name, category, language, stars, description, summary, tags, archived, cover,
         pushed_at AS pushedAt, born_at AS bornAt FROM repos ORDER BY stars DESC, full_name`,
    )
    .then(([result]) => result.map((row) => Object.assign(row, { slug: slugOf(row.name) })));
  const entry = { at: Date.now(), rows };
  cache = entry;
  rows.catch(() => {
    if (cache === entry) cache = undefined;
  });
  return rows;
}

// bỏ cả dấu chấm: “design.md” mà giữ nguyên thì URL trông như một file
const slugOf = (name: string) => name.toLowerCase().replace(/[^a-z0-9_-]+/g, '-');

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const text = (name: string) => (typeof req.query[name] === 'string' ? (req.query[name] as string).trim() : '');
    const [category, q] = [text('category'), text('q')];
    const page = Math.max(1, Math.floor(Number(text('page'))) || 1);

    const rows = await loadRepos();
    const counts = new Map<string, number>();
    for (const row of rows) counts.set(row.category, (counts.get(row.category) ?? 0) + 1);

    let found = category ? rows.filter((row) => row.category === category) : rows;
    if (q) {
      const docs = await repoDocs();
      const byName = new Map(found.map((row) => [row.name as string, row]));
      const allowed = [...byName.keys()].flatMap((name) => docs.get(name) ?? []);
      found = rankPosts(allowed, q).map((name) => byName.get(name)!);
    }

    // đang tìm mà không chọn kiểu sắp xếp thì giữ thứ tự theo độ liên quan
    const sort = SORTS[text('sort')];
    if (sort) found = [...found].sort(sort);

    res.json({
      items: found.slice((page - 1) * REPO_PAGE_SIZE, page * REPO_PAGE_SIZE),
      total: found.length,
      perPage: REPO_PAGE_SIZE,
      all: rows.length,
      categories: Object.entries(REPO_GROUPS).flatMap(([group, labels]) =>
        Object.entries(labels)
          .filter(([key]) => counts.has(key))
          .map(([key, label]) => ({ key, label, group, count: counts.get(key) })),
      ),
    });
  } catch (e) {
    next(e);
  }
});

router.get(
  '/find',
  findHandler({
    kind: 'repo',
    hydrate: async (ids) => {
      const byName = new Map((await loadRepos()).map((row) => [row.name as string, row]));
      return new Map(ids.flatMap((id) => (byName.has(id) ? [[id, byName.get(id)!] as const] : [])));
    },
  }),
);

const RELATED = 3;
const LABELS = Object.assign({}, ...Object.values(REPO_GROUPS)) as Record<string, string>;

router.get('/slugs', async (req, res, next) => {
  try {
    res.json({ items: (await loadRepos()).map((row) => row.slug) });
  } catch (e) {
    next(e);
  }
});

router.get('/names', async (req, res, next) => {
  try {
    res.json({ items: (await loadRepos()).map(({ name, slug, category }) => ({ name, slug, category })) });
  } catch (e) {
    next(e);
  }
});

router.get('/:slug', async (req, res, next) => {
  try {
    const rows = await loadRepos();
    const repo = rows.find((row) => row.slug === req.params.slug);
    if (!repo) return res.status(404).json({ error: 'Không tìm thấy repo' });
    const [[extra]] = await db.execute<RowDataPacket[]>(
      'SELECT detail, meta, born_at AS bornAt FROM repos WHERE full_name = ?',
      [repo.name],
    );
    res.json({
      ...repo,
      categoryLabel: LABELS[repo.category] ?? repo.category,
      detail: extra?.detail ? JSON.parse(extra.detail) : null,
      meta: extra?.meta ? JSON.parse(extra.meta) : null,
      related: rows.filter((row) => row.category === repo.category && row !== repo).slice(0, RELATED),
    });
  } catch (e) {
    next(e);
  }
});

export default router;
