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
      `SELECT t.slug AS topic, t.name AS topicName, s.slug, s.name, COUNT(*) AS total, SUM(q.is_free) AS free
       FROM ${PUBLISHED} WHERE q.status = 'published'
       GROUP BY t.id, s.id ORDER BY t.name, s.name`,
    );
    const topics = new Map<string, { slug: string; name: string; sets: object[] }>();
    for (const { topic, topicName, slug, name, total, free } of rows) {
      if (!topics.has(topic)) topics.set(topic, { slug: topic, name: topicName, sets: [] });
      topics.get(topic)!.sets.push({ slug, name, total: Number(total), free: Number(free) });
    }
    res.json({ items: [...topics.values()] });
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
      `SELECT slug, title, level, position, is_free FROM interview_questions ${filter.where()}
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

    const [around] = await db.execute<RowDataPacket[]>(
      `(SELECT slug, title, position FROM interview_questions
         WHERE set_id = ? AND status = 'published' AND position < ? ORDER BY position DESC LIMIT 1)
       UNION ALL
       (SELECT slug, title, position FROM interview_questions
         WHERE set_id = ? AND status = 'published' AND position > ? ORDER BY position LIMIT 1)`,
      [row.set_id, row.position, row.set_id, row.position],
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
      topicName: row.topicName,
      setName: row.setName,
      premium,
      locked,
      metered,
      remaining: metered ? INTERVIEW.meterPerDay - new Set([...seen, row.id]).size : 0,
      prev: around.find((other) => other.position < row.position) ?? null,
      next: around.find((other) => other.position > row.position) ?? null,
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
