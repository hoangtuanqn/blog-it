import { Router } from 'express';
import type { RowDataPacket } from 'mysql2';
import { LIBRARY_HIDDEN, PLACEHOLDER_SOURCE } from '~/config/libraryHidden';
import { findHandler } from '~/controllers/itemFind';
import db from '~/db';
import { label, LIBRARY_TYPES, skillGroup } from '~/services/library';
import { buildDoc, rankPosts, type SearchDoc } from '~/services/postSearch';

const router = Router();
const PER_PAGE = 24;
const CACHE_MS = 10 * 60 * 1000;
const VISIBLE = `CONCAT(type, '/', slug) NOT IN (?) AND source_url NOT LIKE '${PLACEHOLDER_SOURCE}'`;
const CARD =
  'type, slug, name, category, COALESCE(description_vi, description) AS description, description_vi IS NOT NULL AS vi, author, downloads, weekly, source_url AS sourceUrl';

const SORTS: Record<string, string> = {
  popular: 'downloads DESC, name',
  trending: 'weekly DESC, downloads DESC',
  name: 'name',
};

const card = ({ original, ...row }: RowDataPacket): Record<string, any> => {
  const category = row.type === 'skills' ? skillGroup(row.category as string, row.name as string) : row.category;
  return { ...row, category: category as string, vi: Boolean(row.vi), categoryLabel: label(category as string) };
};

type Listing = {
  rows: RowDataPacket[];
  cards: RowDataPacket[];
  docs: () => Map<string, SearchDoc>;
  byType: Map<string, number>;
};

// shortcut: cache nằm trong bộ nhớ một tiến trình, mục mới nhập vào DB hiện sau tối đa CACHE_MS; chạy nhiều tiến trình API thì đổi sang cache dùng chung
const listings = new Map<string, { at: number; value: Promise<Listing> }>();

async function readListing(type: string, sort: string): Promise<Listing> {
  const [rows] = await db.query<RowDataPacket[]>(
    `SELECT ${CARD}, description AS original FROM library WHERE type = ? AND ${VISIBLE} ORDER BY ${sort}`,
    [type, LIBRARY_HIDDEN],
  );
  const cards: RowDataPacket[] = rows.map((row) => Object.assign(row, card(row), { original: row.original as string }));
  // chỉ mục tìm chiếm phần lớn thời gian tải nguội nên chỉ dựng khi có người tìm
  let built: Map<string, SearchDoc> | undefined;
  const docs = () =>
    (built ??= new Map(
      cards.map((row) => [
        row.slug as string,
        buildDoc(row.slug, { title: row.name, summary: `${row.description} ${row.categoryLabel}`, body: row.original }),
      ]),
    ));
  const [counts] = await db.query<RowDataPacket[]>(
    `SELECT type, COUNT(*) AS count FROM library WHERE ${VISIBLE} GROUP BY type`,
    [LIBRARY_HIDDEN],
  );
  return { rows, cards, docs, byType: new Map(counts.map((row) => [row.type as string, Number(row.count)])) };
}

function listing(type: string, sort: string): Promise<Listing> {
  const key = `${type}|${sort}`;
  const hit = listings.get(key);
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.value;
  const value = readListing(type, sort);
  if (!hit) {
    listings.set(key, { at: Date.now(), value });
    value.catch(() => listings.delete(key));
    return value;
  }
  // hết hạn: trả bản cũ ngay, làm mới ngầm để không người đọc nào phải chờ
  hit.at = Date.now();
  value.then(
    () => listings.set(key, { at: Date.now(), value }),
    (e) => console.error('[library] làm mới danh sách lỗi', e),
  );
  return hit.value;
}

router.get('/', async (req, res, next) => {
  try {
    const text = (name: string) => (typeof req.query[name] === 'string' ? (req.query[name] as string).trim() : '');
    const type = text('type') in LIBRARY_TYPES ? text('type') : 'skills';
    const q = text('q');
    // link cũ còn mang tên danh mục gốc thì đưa về nhóm
    const category = type === 'skills' ? skillGroup(text('category')) : text('category');
    const sort = SORTS[text('sort')];
    const { rows, cards, docs: buildDocs, byType } = await listing(type, sort ?? SORTS.popular);
    let found = category ? cards.filter((row) => row.category === category) : [...cards];
    if (q) {
      const allDocs = buildDocs();
      const docs = found.map((row) => allDocs.get(row.slug)!);
      const rank = new Map(rankPosts(docs, q).map((slug, i) => [slug, i]));
      found = found.filter((row) => rank.has(row.slug));
      // đang tìm mà không chọn kiểu sắp xếp thì xếp theo độ liên quan
      if (!sort) found.sort((a, b) => rank.get(a.slug)! - rank.get(b.slug)!);
    }
    const page = Math.max(1, Number(text('page')) || 1);
    const byCategory = new Map<string, number>();
    for (const row of cards) if (row.category) byCategory.set(row.category, (byCategory.get(row.category) ?? 0) + 1);
    res.json({
      type,
      items: found.slice((page - 1) * PER_PAGE, page * PER_PAGE).map(({ original, ...row }) => row),
      total: found.length,
      all: rows.length,
      page,
      perPage: PER_PAGE,
      types: Object.entries(LIBRARY_TYPES)
        .filter(([key]) => byType.has(key))
        .map(([key, value]) => ({ key, label: value.label, count: byType.get(key)! })),
      categories: [...byCategory]
        .map(([key, count]) => ({ key, label: label(key), count }))
        .sort((a, b) => a.label.localeCompare(b.label)),
    });
  } catch (e) {
    next(e);
  }
});

router.get(
  '/find',
  findHandler({
    kind: 'library',
    group: (req) => (typeof req.query.type === 'string' && req.query.type in LIBRARY_TYPES ? req.query.type : ''),
    hydrate: async (ids) => {
      if (!ids.length) return new Map();
      const [rows] = await db.query<RowDataPacket[]>(
        `SELECT ${CARD} FROM library WHERE CONCAT(type, '/', slug) IN (?) AND ${VISIBLE}`,
        [ids, LIBRARY_HIDDEN],
      );
      return new Map(rows.map((row) => [`${row.type}/${row.slug}`, card(row)]));
    },
  }),
);

// cho sitemap: chỉ cần loại và đường dẫn của mọi mục
router.get('/slugs', async (_req, res, next) => {
  try {
    const [items] = await db.query<RowDataPacket[]>(
      `SELECT type, slug FROM library WHERE ${VISIBLE} ORDER BY type, slug`,
      [LIBRARY_HIDDEN],
    );
    res.json({ items });
  } catch (e) {
    next(e);
  }
});

router.get('/item', async (req, res, next) => {
  try {
    const { type, slug } = req.query;
    if (typeof type !== 'string' || typeof slug !== 'string') return res.status(400).json({ error: 'Thiếu tham số' });
    const [[row]] = await db.query<RowDataPacket[]>(
      `SELECT ${CARD}, install, content, files, detail_vi FROM library WHERE type = ? AND slug = ? AND ${VISIBLE}`,
      [type, slug, LIBRARY_HIDDEN],
    );
    if (!row) return res.status(404).json({ error: 'Không tìm thấy' });
    const [related] = await db.query<RowDataPacket[]>(
      `SELECT ${CARD} FROM library WHERE type = ? AND category = ? AND slug <> ? AND ${VISIBLE}
       ORDER BY downloads DESC LIMIT 3`,
      [type, row.category, slug, LIBRARY_HIDDEN],
    );
    res.json({
      ...card(row),
      files: JSON.parse((row.files as string | null) ?? '[]') as string[],
      detailVi: JSON.parse((row.detail_vi as string | null) ?? 'null') as unknown,
      typeLabel: LIBRARY_TYPES[type]?.label ?? type,
      related: related.map(card),
    });
  } catch (e) {
    next(e);
  }
});

export default router;
