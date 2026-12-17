import { Router, type NextFunction, type Request, type Response } from 'express';
import type { RowDataPacket } from 'mysql2';
import db from '~/db';
import { cookies, loadUser, rand, setCookie } from '~/auth';
import { INTERVIEW, SECONDS_PER_DAY } from '~/config/constants';
import { listInput, sqlFilter } from '~/services/listQuery';
import { clientIp, isRateLimited } from '~/services/rateLimit';
import { meterAllows, readMeter, teaser, writeMeter } from '~/services/interviewAccess';

const router = Router();
router.use(loadUser);

// shortcut: khóa ký ngẫu nhiên theo tiến trình, restart là đếm lại; đưa vào .env nếu chạy nhiều tiến trình
const METER_SECRET = rand();

// shortcut: VIP hiện chỉ là admin; bước thanh toán sẽ cộng thêm đơn đã trả còn hạn
const isVip = (req: Request) => Boolean(req.user?.isAdmin);

const seenToday = (req: Request) => readMeter(cookies(req)[INTERVIEW.meterCookie], METER_SECRET);

const PUBLISHED = `interview_questions q JOIN interview_sets s ON s.id = q.set_id
  JOIN interview_topics t ON t.id = s.topic_id`;

const handle =
  (work: (req: Request, res: Response) => Promise<unknown>) => (req: Request, res: Response, next: NextFunction) =>
    work(req, res).catch(next);

router.get('/plans', (req, res) => {
  res.json({ items: INTERVIEW.plans });
});

router.get(
  '/topics',
  handle(async (req, res) => {
    const [rows] = await db.query<RowDataPacket[]>(
      `SELECT t.slug AS topic, t.name AS topicName, s.slug, s.name, q.level, COUNT(*) AS total, SUM(q.is_free) AS free
       FROM ${PUBLISHED} WHERE q.status = 'published'
       GROUP BY t.id, s.id, q.level ORDER BY t.name, s.name`,
    );
    type SetSummary = { slug: string; name: string; total: number; free: number; levels: Record<string, number> };
    const topics = new Map<string, { slug: string; name: string; sets: SetSummary[] }>();
    for (const row of rows) {
      if (!topics.has(row.topic)) topics.set(row.topic, { slug: row.topic, name: row.topicName, sets: [] });
      const { sets } = topics.get(row.topic)!;
      let set = sets.find((other) => other.slug === row.slug);
      if (!set) sets.push((set = { slug: row.slug, name: row.name, total: 0, free: 0, levels: {} }));
      set.total += Number(row.total);
      set.free += Number(row.free);
      set.levels[row.level] = Number(row.total);
    }
    res.json({ items: [...topics.values()] });
  }),
);

const CARD = `CONCAT(t.slug, '/', s.slug, '/', q.slug) AS path, q.id, q.title, q.level, q.is_free, s.name AS setName`;

router.get(
  '/search',
  handle(async (req, res) => {
    const { q, text, offset, like, perPage } = listInput({ ...req.query, perPage: INTERVIEW.pageSize });
    // chưa gõ gì thì không đổ cả ngân hàng câu hỏi ra
    if (q.length < 2) return res.json({ items: [], total: 0, perPage });

    const filter = sqlFilter();
    filter.add("q.status = 'published'");
    filter.add('q.title LIKE ?', like);
    if (INTERVIEW.levels.includes(text('level'))) filter.add('q.level = ?', text('level'));

    const [[{ total }]] = await db.query<RowDataPacket[]>(
      `SELECT COUNT(*) AS total FROM ${PUBLISHED} ${filter.where()}`,
      filter.params,
    );
    const [rows] = await db.query<RowDataPacket[]>(
      `SELECT ${CARD} FROM ${PUBLISHED} ${filter.where()} ORDER BY s.name, q.position LIMIT ? OFFSET ?`,
      [...filter.params, perPage, offset],
    );
    const vip = isVip(req);
    res.json({ total, perPage, items: rows.map(({ is_free, ...row }) => ({ ...row, locked: !vip && !is_free })) });
  }),
);

/** Một câu miễn phí bất kỳ để khách thử ngay ở trang đầu. */
router.get(
  '/sample',
  handle(async (req, res) => {
    const [[row]] = await db.query<RowDataPacket[]>(
      `SELECT ${CARD}, q.answer_md FROM ${PUBLISHED}
       WHERE q.status = 'published' AND q.is_free = 1 ORDER BY RAND() LIMIT 1`,
    );
    if (!row) return res.json({ item: null });
    const { answer_md, is_free, ...card } = row;
    const excerpt = String(answer_md).split('```')[0].trim().split('\n\n').slice(0, 2).join('\n\n');
    res.json({ item: { ...card, excerpt } });
  }),
);

router.get(
  '/random',
  handle(async (req, res) => {
    const text = (value: unknown) => (typeof value === 'string' ? value : '');
    const [[row]] = await db.execute<RowDataPacket[]>(
      `SELECT CONCAT(t.slug, '/', s.slug, '/', q.slug) AS path FROM ${PUBLISHED}
       WHERE q.status = 'published' AND t.slug = ? AND s.slug = ? ORDER BY RAND() LIMIT 1`,
      [text(req.query.topic), text(req.query.set)],
    );
    if (!row) return res.status(404).json({ error: 'Không tìm thấy đề' });
    res.json({ path: row.path });
  }),
);

router.get(
  '/sets/:topic/:set',
  handle(async (req, res) => {
    const { topic, set } = req.params as Record<string, string>;
    const [[info]] = await db.execute<RowDataPacket[]>(
      `SELECT s.id, s.name, t.name AS topicName, COUNT(*) AS total, SUM(q.is_free) AS free
       FROM ${PUBLISHED} WHERE t.slug = ? AND s.slug = ? AND q.status = 'published' GROUP BY s.id`,
      [topic, set],
    );
    if (!info) return res.status(404).json({ error: 'Không tìm thấy đề' });

    const { q, text, offset, like, perPage } = listInput({ ...req.query, perPage: INTERVIEW.pageSize });
    const filter = sqlFilter();
    filter.add("set_id = ? AND status = 'published'", info.id);
    if (INTERVIEW.levels.includes(text('level'))) filter.add('level = ?', text('level'));
    if (q) filter.add('title LIKE ?', like);

    const [[{ matched }]] = await db.query<RowDataPacket[]>(
      `SELECT COUNT(*) AS matched FROM interview_questions ${filter.where()}`,
      filter.params,
    );
    const [rows] = await db.query<RowDataPacket[]>(
      `SELECT id, slug, title, level, position, is_free FROM interview_questions ${filter.where()}
       ORDER BY position LIMIT ? OFFSET ?`,
      [...filter.params, perPage, offset],
    );
    const vip = isVip(req);
    res.json({
      topicName: info.topicName,
      name: info.name,
      total: Number(info.total),
      free: Number(info.free),
      matched,
      perPage,
      vip,
      items: rows.map(({ is_free, ...row }) => ({ ...row, free: !!is_free, locked: !vip && !is_free })),
    });
  }),
);

router.get(
  '/questions/:topic/:set/:slug',
  handle(async (req, res) => {
    const { topic, set, slug } = req.params as Record<string, string>;
    const [[row]] = await db.execute<RowDataPacket[]>(
      `SELECT q.*, t.name AS topicName, s.name AS setName FROM ${PUBLISHED}
       WHERE t.slug = ? AND s.slug = ? AND q.slug = ? AND q.status = 'published'`,
      [topic, set, slug],
    );
    if (!row) return res.status(404).json({ error: 'Không tìm thấy câu hỏi' });

    const vip = isVip(req);
    const premium = !row.is_free;
    let locked = premium && !vip;
    let metered = false;
    const seen = locked ? seenToday(req) : [];
    if (locked && meterAllows(seen, row.id) && !isRateLimited(`meter:${clientIp(req)}`, INTERVIEW.meterIpLimit)) {
      locked = false;
      metered = true;
    }

    // cửa sổ câu lân cận cho thanh điều hướng bên trái
    const [around] = await db.execute<RowDataPacket[]>(
      `(SELECT slug, title, position, is_free FROM interview_questions
         WHERE set_id = ? AND status = 'published' AND position < ? ORDER BY position DESC LIMIT ${INTERVIEW.nearby})
       UNION ALL
       (SELECT slug, title, position, is_free FROM interview_questions
         WHERE set_id = ? AND status = 'published' AND position >= ? ORDER BY position LIMIT ${INTERVIEW.nearby + 1})
       ORDER BY position`,
      [row.set_id, row.position, row.set_id, row.position],
    );
    const here = around.findIndex((other) => other.position === row.position);
    const [[{ total }]] = await db.execute<RowDataPacket[]>(
      "SELECT COUNT(*) AS total FROM interview_questions WHERE set_id = ? AND status = 'published'",
      [row.set_id],
    );

    // chữ bị khóa không được rời server
    const body = locked
      ? { answer: teaser(row.answer_md) }
      : {
          answer: row.answer_md,
          keyPoints: row.key_points_md,
          followups: row.followups_md,
          mistakes: row.mistakes_md,
        };
    res.json({
      id: row.id,
      slug: row.slug,
      title: row.title,
      level: row.level,
      kind: row.kind,
      position: row.position,
      total: Number(total),
      topicName: row.topicName,
      setName: row.setName,
      premium,
      locked,
      metered,
      remaining: metered ? INTERVIEW.meterPerDay - new Set([...seen, row.id]).size : 0,
      prev: around[here - 1] ?? null,
      next: around[here + 1] ?? null,
      nearby: around.map(({ is_free, ...other }) => ({ ...other, locked: !vip && !is_free })),
      ...body,
    });
  }),
);

router.post('/views/:id', (req, res) => {
  const id = Number(req.params.id);
  const seen = seenToday(req);
  if (Number.isSafeInteger(id) && id > 0 && !seen.includes(id) && meterAllows(seen, id)) {
    setCookie(res, INTERVIEW.meterCookie, writeMeter([...seen, id], METER_SECRET), SECONDS_PER_DAY);
  }
  res.status(204).end();
});

router.get(
  '/sitemap',
  handle(async (req, res) => {
    const [rows] = await db.query<RowDataPacket[]>(
      `SELECT CONCAT(t.slug, '/', s.slug, '/', q.slug) AS path, q.updated_at FROM ${PUBLISHED}
       WHERE q.status = 'published'`,
    );
    res.json({ items: rows });
  }),
);

export default router;
