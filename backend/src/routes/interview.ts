import express, { Router, type NextFunction, type Request, type Response } from 'express';
import type { RowDataPacket } from 'mysql2';
import db from '~/db';
import { cookies, loadUser, rand, requireUser, setCookie } from '~/auth';
import { FEEDBACK, GRADING, INTERVIEW, SECONDS_PER_DAY, TALK, VOICE } from '~/config/constants';
import { gradeAnswer, gradingEnabled, type Rubric } from '~/services/grading';
import { listInput, sqlFilter } from '~/services/listQuery';
import { rankPosts } from '~/services/postSearch';
import { questionDocs } from '~/services/searchIndex';
import { clientIp, isRateLimited } from '~/services/rateLimit';
import { hasQuestions } from '~/services/orders';
import { paymentOpen } from '~/services/sepay';
import { loadVip } from '~/services/vip';
import { keyterms } from '~/services/keyterms';
import { related } from '~/services/related';
import { cachedVoice, synthesize, transcribe, transcribeEnabled, voiceEnabled } from '~/services/voice';
import { reply, type Turn } from '~/services/interviewer';
import { dueQuestions, type Scored } from '~/services/review';
import { freeMockOpen } from '~/services/freeMock';
import { parseFeedback } from '~/services/feedback';
import { meterAllows, readMeter, teaser, writeMeter } from '~/services/interviewAccess';

const router = Router();
router.use(loadUser, loadVip);

// shortcut: khóa ký ngẫu nhiên theo tiến trình, restart là đếm lại; đưa vào .env nếu chạy nhiều tiến trình
const METER_SECRET = rand();

const seenToday = (req: Request) => readMeter(cookies(req)[INTERVIEW.meterCookie], METER_SECRET);

const PUBLISHED = `interview_questions q JOIN interview_sets s ON s.id = q.set_id
  JOIN interview_topics t ON t.id = s.topic_id`;

// đã xóa dữ liệu thì dòng chỉ còn để đếm lượt chấm
const KEPT = "answer <> ''";
const SCORE = `JSON_UNQUOTE(JSON_EXTRACT(result, '$.score')) + 0`;

/** Điểm cao nhất từng câu của một người; khách thì rỗng. */
async function bestScores(userId?: number) {
  if (!userId) return new Map<number, number>();
  const [rows] = await db.execute<RowDataPacket[]>(
    `SELECT question_id AS id, MAX(${SCORE}) AS best FROM interview_attempts WHERE user_id = ? AND ${KEPT} GROUP BY question_id`,
    [userId],
  );
  return new Map(rows.map((row) => [Number(row.id), Number(row.best)]));
}

// đạt từ điểm này thì không còn tính là câu yếu
const PASS = GRADING.passScore;

// phỏng vấn thử và AI chấm dành cho VIP, trừ đợt miễn phí
const mayInterview = (req: Request) => Boolean(req.vip) || freeMockOpen();

// hạn mức tính trong 30 ngày gần nhất
async function gradeQuota(userId: number, vip: boolean) {
  const [[{ used }]] = await db.execute<RowDataPacket[]>(
    `SELECT COUNT(*) AS used FROM interview_attempts
     WHERE user_id = ? AND created_at > NOW() - INTERVAL 30 DAY`,
    [userId],
  );
  const limit = vip ? GRADING.vipMonthly : GRADING.freeMonthly;
  return { limit, left: Math.max(0, limit - Number(used)) };
}

const handle =
  (work: (req: Request, res: Response) => Promise<unknown>) => (req: Request, res: Response, next: NextFunction) =>
    work(req, res).catch(next);

// tài khoản thường hết lượt chấm thì cũng không được gọi tiếp các dịch vụ AI tốn tiền
async function usedUp(req: Request) {
  return !req.vip && !(await gradeQuota(req.user!.id, false)).left;
}
const USED_UP = 'Bạn đã dùng hết lượt miễn phí trong 30 ngày';

router.get(
  '/plans',
  handle(async (req, res) => {
    const open = paymentOpen() && (await hasQuestions());
    const voice = voiceEnabled();
    const grading = gradingEnabled() ? { vip: GRADING.vipMonthly, free: GRADING.freeMonthly } : null;
    const transcribing = transcribeEnabled();
    const freeUntil = freeMockOpen() ? INTERVIEW.freeMockUntil : null;
    res.json({ items: INTERVIEW.plans, open, trial: INTERVIEW.meterPerDay, voice, transcribing, grading, freeUntil });
  }),
);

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

const CARD = `CONCAT(t.slug, '/', s.slug, '/', q.slug) AS path, q.id, q.title, q.level, q.is_free, s.name AS setName, t.name AS topicName`;

router.get(
  '/search',
  handle(async (req, res) => {
    const { q, text, offset, perPage } = listInput({ ...req.query, perPage: INTERVIEW.pageSize });
    // chưa gõ gì thì không đổ cả ngân hàng câu hỏi ra
    if (q.length < 2) return res.json({ items: [], total: 0, perPage });

    const filter = sqlFilter();
    filter.add("q.status = 'published'");
    if (INTERVIEW.levels.includes(text('level'))) filter.add('q.level = ?', text('level'));

    const [allowedRows] = await db.query<RowDataPacket[]>(
      `SELECT q.id FROM ${PUBLISHED} ${filter.where()} ORDER BY s.name, q.position`,
      filter.params,
    );
    const docs = await questionDocs();
    const ranked = rankPosts(
      allowedRows.flatMap((row) => docs.get(String(row.id)) ?? []),
      q,
    );
    const ids = ranked.slice(offset, offset + perPage);
    const total = ranked.length;
    if (!ids.length) return res.json({ total, perPage, items: [] });

    const [found] = await db.query<RowDataPacket[]>(`SELECT ${CARD} FROM ${PUBLISHED} WHERE q.id IN (?)`, [ids]);
    const byId = new Map(found.map((row) => [String(row.id), row]));
    const rows = ids.flatMap((id) => byId.get(id) ?? []);
    const vip = Boolean(req.vip);
    res.json({ total, perPage, items: rows.map(({ is_free, ...row }) => ({ ...row, locked: !vip && !is_free })) });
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
    const scores = await bestScores(req.user?.id);
    const status = text('status');
    if (req.user && (status === 'todo' || status === 'weak')) {
      const ids = [...scores].filter(([, best]) => status === 'todo' || best < PASS).map(([id]) => id);
      const marks = ids.map(() => '?').join(', ');
      if (status === 'weak') filter.add(ids.length ? `id IN (${marks})` : 'FALSE', ...ids);
      else if (ids.length) filter.add(`id NOT IN (${marks})`, ...ids);
    }

    const [[{ matched }]] = await db.query<RowDataPacket[]>(
      `SELECT COUNT(*) AS matched FROM interview_questions ${filter.where()}`,
      filter.params,
    );
    const [rows] = await db.query<RowDataPacket[]>(
      `SELECT id, slug, title, level, position, is_free FROM interview_questions ${filter.where()}
       ORDER BY position LIMIT ? OFFSET ?`,
      [...filter.params, perPage, offset],
    );
    const vip = Boolean(req.vip);
    res.json({
      topicName: info.topicName,
      name: info.name,
      total: Number(info.total),
      free: Number(info.free),
      matched,
      perPage,
      vip,
      signedIn: Boolean(req.user),
      items: rows.map(({ is_free, ...row }) => ({
        ...row,
        free: !!is_free,
        locked: !vip && !is_free,
        best: scores.get(row.id) ?? null,
      })),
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

    const vip = Boolean(req.vip);
    const premium = !row.is_free;
    let locked = premium && !vip;
    let metered = false;
    const seen = locked ? seenToday(req) : [];
    if (locked && meterAllows(seen, row.id) && !isRateLimited(`meter:${clientIp(req)}`, INTERVIEW.meterIpLimit)) {
      locked = false;
      metered = true;
    }

    const [around] = await db.execute<RowDataPacket[]>(
      `SELECT id, slug, title, position, is_free FROM interview_questions
       WHERE set_id = ? AND status = 'published' ORDER BY position`,
      [row.set_id],
    );
    const here = around.findIndex((other) => other.position === row.position);
    const nearby = around.slice(Math.max(here - INTERVIEW.nearbyRadius, 0), here + INTERVIEW.nearbyRadius + 1);
    const [sameTopic] = await db.execute<(RowDataPacket & { id: number; title: string; path: string })[]>(
      `SELECT q.id, q.title, CONCAT(t.slug, '/', s.slug, '/', q.slug) AS path FROM ${PUBLISHED}
       WHERE q.status = 'published' AND t.id = (SELECT topic_id FROM interview_sets WHERE id = ?)`,
      [row.set_id],
    );
    const shown = new Set(nearby.map((other) => other.id));
    const others = sameTopic.filter((other) => !shown.has(other.id));
    const [posts] = await db.query<(RowDataPacket & { slug: string; title: string })[]>(
      "SELECT slug, title FROM posts WHERE status = 'published'",
    );
    const scores = await bestScores(req.user?.id);
    const gradesLeft = req.user && vip ? (await gradeQuota(req.user.id, true)).left : null;
    const full = {
      answer: row.answer_md,
      keyPoints: row.key_points_md,
      followups: row.followups_md,
      mistakes: row.mistakes_md,
    };
    // Câu khóa vẫn gửi kèm bản đầy đủ: trang đặt ẩn trong HTML cho Google lập chỉ mục (đã khai là nội dung trả phí).
    // Chấp nhận kẽ hở: người biết xem mã nguồn đọc được.
    const body = locked ? { answer: teaser(row.answer_md), indexed: full } : full;
    res.json({
      id: row.id,
      slug: row.slug,
      title: row.title,
      level: row.level,
      kind: row.kind,
      position: row.position,
      total: around.length,
      topicName: row.topicName,
      setName: row.setName,
      premium,
      locked,
      // người thường vẫn thấy khung trả lời, trong đó là lời mời nâng cấp
      gradable: gradingEnabled(),
      best: scores.get(row.id) ?? null,
      gradesLeft,
      metered,
      remaining: metered ? INTERVIEW.meterPerDay - new Set([...seen, row.id]).size : 0,
      prev: around[here - 1] ?? null,
      next: around[here + 1] ?? null,
      related: related(row.title, others, (other) => other.title, INTERVIEW.relatedSize).map(({ title, path }) => ({
        title,
        path,
      })),
      posts: related(row.title, posts, (post) => post.title, INTERVIEW.relatedPosts),
      nearby: nearby.map(({ is_free, ...other }) => ({
        ...other,
        locked: !vip && !is_free,
        best: scores.get(other.id) ?? null,
      })),
      ...body,
    });
  }),
);

// mỗi người chỉ một lượt đang chấm, để bấm dồn không vượt hạn mức
const inFlight = new Set<number>();

router.post(
  '/grade/:id',
  requireUser,
  handle(async (req, res) => {
    if (!gradingEnabled()) return res.status(503).json({ error: 'Chấm bằng AI chưa mở' });
    if (!mayInterview(req)) return res.status(403).json({ error: 'Vui lòng nâng cấp VIP để được AI chấm câu trả lời' });
    const answer = String(req.body?.answer ?? '').trim();
    if (answer.length < GRADING.answerMin || answer.length > GRADING.answerMax) {
      return res.status(400).json({ error: `Câu trả lời cần từ ${GRADING.answerMin} đến ${GRADING.answerMax} ký tự` });
    }

    const [[question]] = await db.execute<(RowDataPacket & Rubric)[]>(
      `SELECT q.id, q.title, q.answer_md, q.key_points_md, q.mistakes_md FROM ${PUBLISHED}
       WHERE q.id = ? AND q.status = 'published'`,
      [Number(req.params.id) || 0],
    );
    if (!question) return res.status(404).json({ error: 'Không tìm thấy câu hỏi' });
    const userId = req.user!.id;
    if (inFlight.has(userId) || isRateLimited(`grade:${clientIp(req)}`, GRADING.ipLimit)) {
      return res.status(429).json({ error: 'Bạn gửi nhanh quá, chờ một chút' });
    }
    inFlight.add(userId);
    try {
      const { limit, left } = await gradeQuota(userId, Boolean(req.vip));
      if (!left) return res.status(429).json({ error: `Bạn đã dùng hết ${limit} lượt chấm trong 30 ngày` });

      const grade = await gradeAnswer(question, answer);
      await db.execute('INSERT INTO interview_attempts (user_id, question_id, answer, result) VALUES (?, ?, ?, ?)', [
        userId,
        question.id,
        answer,
        JSON.stringify(grade),
      ]);
      res.json({ ...grade, remaining: left - 1 });
    } finally {
      inFlight.delete(userId);
    }
  }),
);

router.get(
  '/attempts/:id',
  requireUser,
  handle(async (req, res) => {
    const [rows] = await db.execute<RowDataPacket[]>(
      `SELECT id, answer, result, UNIX_TIMESTAMP(created_at) AS at FROM interview_attempts
       WHERE user_id = ? AND question_id = ? AND ${KEPT} ORDER BY id DESC LIMIT 10`,
      [req.user!.id, Number(req.params.id) || 0],
    );
    res.json({
      items: rows.map(({ result, at, ...row }) => ({
        ...row,
        at: Number(at) * 1000,
        // MariaDB trả JSON về dạng chuỗi, MySQL thì đã parse sẵn
        ...(typeof result === 'string' ? JSON.parse(result) : result),
      })),
    });
  }),
);

router.get(
  '/review',
  handle(async (req, res) => {
    if (!req.user) return res.json({ items: [] });
    const [attempts] = await db.execute<(RowDataPacket & Scored)[]>(
      `SELECT question_id AS questionId, ${SCORE} AS score, UNIX_TIMESTAMP(created_at) AS at
       FROM interview_attempts WHERE user_id = ? AND ${KEPT}`,
      [req.user.id],
    );
    const due = dueQuestions(
      attempts.map((row) => ({ questionId: row.questionId, score: Number(row.score), at: Number(row.at) })),
      Date.now() / 1000,
    ).slice(0, INTERVIEW.pageSize);
    if (!due.length) return res.json({ items: [] });

    // hết VIP thì câu đang khóa không còn chấm được, nên không nhắc ôn
    const [rows] = await db.query<RowDataPacket[]>(
      `SELECT ${CARD} FROM ${PUBLISHED}
       WHERE q.status = 'published' AND q.id IN (?)${req.vip ? '' : ' AND q.is_free = 1'}`,
      [due],
    );
    const scores = await bestScores(req.user.id);
    const items = due.flatMap((id) => {
      const row = rows.find((other) => other.id === id);
      if (!row) return [];
      const { is_free: _free, ...card } = row;
      return [{ ...card, locked: false, best: scores.get(id) ?? null }];
    });
    res.json({ items });
  }),
);

router.post(
  '/mock',
  requireUser,
  handle(async (req, res) => {
    if (!gradingEnabled()) return res.status(503).json({ error: 'Chấm bằng AI chưa mở' });
    if (!mayInterview(req)) return res.status(403).json({ error: 'Phỏng vấn thử dành cho VIP' });
    const { left } = await gradeQuota(req.user!.id, Boolean(req.vip));
    if (left < GRADING.mockSize) {
      return res.status(429).json({ error: `Cần còn ít nhất ${GRADING.mockSize} lượt chấm, bạn còn ${left}` });
    }

    const filter = sqlFilter();
    filter.add("q.status = 'published'");
    filter.add('t.slug = ? AND s.slug = ?', String(req.body?.topic ?? ''), String(req.body?.set ?? ''));
    if (INTERVIEW.levels.includes(req.body?.level)) filter.add('q.level = ?', req.body.level);
    const done = [...(await bestScores(req.user!.id)).keys()];
    // câu chưa làm lên trước; chỉ gửi đề bài, đáp án ở lại máy chủ
    const [items] = await db.query<RowDataPacket[]>(
      `SELECT q.id, q.title, q.level, CONCAT(t.slug, '/', s.slug, '/', q.slug) AS path FROM ${PUBLISHED}
       ${filter.where()} ORDER BY ${done.length ? 'q.id IN (?), ' : ''}RAND() LIMIT ?`,
      [...filter.params, ...(done.length ? [done] : []), GRADING.mockSize],
    );
    if (!items.length) return res.status(404).json({ error: 'Đề này chưa có câu ở cấp độ đó' });
    res.json({ items });
  }),
);

// không xóa hẳn dòng: lượt chấm đếm theo dòng, xóa là ai cũng tự nạp lại được lượt
router.delete(
  '/attempts',
  requireUser,
  handle(async (req, res) => {
    await db.execute("UPDATE interview_attempts SET answer = '', result = '{}' WHERE user_id = ?", [req.user!.id]);
    await db.execute('DELETE FROM interview_feedback WHERE user_id = ?', [req.user!.id]);
    res.status(204).end();
  }),
);

router.post(
  '/talk/:id',
  requireUser,
  handle(async (req, res) => {
    if (!gradingEnabled()) return res.status(503).json({ error: 'Chấm bằng AI chưa mở' });
    if (!mayInterview(req)) return res.status(403).json({ error: 'Phỏng vấn thử dành cho VIP' });
    const turns: Turn[] = Array.isArray(req.body?.turns) ? req.body.turns : [];
    const valid =
      turns.length > 0 &&
      turns.length < TALK.maxTurns * 2 &&
      turns.every((turn) => (turn?.who === 'sep' || turn?.who === 'ban') && typeof turn.text === 'string') &&
      turns.reduce((sum, turn) => sum + turn.text.length, 0) <= TALK.maxChars;
    if (!valid) return res.status(400).json({ error: 'Hội thoại không hợp lệ' });
    if (await usedUp(req)) return res.status(429).json({ error: USED_UP });
    if (isRateLimited(`talk:${req.user!.id}`, TALK.userLimit)) {
      return res.status(429).json({ error: 'Bạn gửi nhanh quá, chờ một chút' });
    }
    const [[question]] = await db.execute<(RowDataPacket & Rubric)[]>(
      `SELECT q.title, q.answer_md, q.key_points_md, q.mistakes_md FROM ${PUBLISHED}
       WHERE q.status = 'published' AND q.id = ?`,
      [Number(req.params.id) || 0],
    );
    if (!question) return res.status(404).json({ error: 'Không tìm thấy câu hỏi' });
    const answer = await reply(question, turns);
    // không tạo được tiếng thì vẫn trả chữ, trình duyệt tự đọc
    const audio = voiceEnabled()
      ? await synthesize(answer.reply, VOICE.replyModel).catch((err: Error) => void console.error(err.message))
      : undefined;
    res.json({ ...answer, audio: audio?.toString('base64') });
  }),
);

// file ghi âm câu trả lời trong buổi phỏng vấn thử, không lưu lại
router.post(
  '/transcribe',
  requireUser,
  express.raw({ type: ['audio/*', 'video/webm'], limit: VOICE.transcribe.maxBytes }),
  handle(async (req, res) => {
    if (!transcribeEnabled()) return res.status(503).json({ error: 'Chưa bật chép lời' });
    if (!mayInterview(req)) return res.status(403).json({ error: 'Phỏng vấn thử dành cho VIP' });
    if (!Buffer.isBuffer(req.body) || !req.body.length) return res.status(400).json({ error: 'Chưa có đoạn ghi âm' });
    if (await usedUp(req)) return res.status(429).json({ error: USED_UP });
    if (isRateLimited(`transcribe:${req.user!.id}`, TALK.userLimit)) {
      return res.status(429).json({ error: 'Bạn gửi nhanh quá, chờ một chút' });
    }
    try {
      const [[question]] = await db.execute<(RowDataPacket & Rubric)[]>(
        `SELECT q.title, q.answer_md, q.key_points_md FROM ${PUBLISHED} WHERE q.status = 'published' AND q.id = ?`,
        [Number(req.query.question) || 0],
      );
      const terms = question ? keyterms(question.title, question.key_points_md, question.answer_md) : [];
      res.json({ text: await transcribe(req.body, req.get('content-type')!, terms) });
    } catch (error) {
      console.error((error as Error).message);
      res.status(502).json({ error: 'Chưa chép được lời, bạn bấm gửi lại nhé' });
    }
  }),
);

// chỉ đọc câu hỏi có sẵn (0 là câu nghe thử): nhận chữ tùy ý thì ai cũng xài ké được tiền tạo tiếng
router.get(
  '/voice/:id',
  requireUser,
  handle(async (req, res) => {
    if (!voiceEnabled()) return res.status(503).json({ error: 'Chưa bật giọng đọc' });
    if (!mayInterview(req)) return res.status(403).json({ error: 'Phỏng vấn thử dành cho VIP' });
    if (isRateLimited(`voice:${req.user!.id}`, VOICE.userLimit)) {
      return res.status(429).json({ error: 'Bạn gửi nhanh quá, chờ một chút' });
    }
    const id = Number(req.params.id) || 0;
    let text = VOICE.intro;
    if (id) {
      const [[question]] = await db.execute<RowDataPacket[]>(
        `SELECT q.title FROM ${PUBLISHED} WHERE q.status = 'published' AND q.id = ?`,
        [id],
      );
      if (!question) return res.status(404).json({ error: 'Không tìm thấy câu hỏi' });
      text = question.title;
    }
    res
      // hỏi lại mỗi lần (ETag trả 304) để đổi giọng là nghe được ngay
      .set('Cache-Control', 'private, no-cache')
      .type('audio/wav')
      .send(await cachedVoice(text));
  }),
);

// đánh giá thì mỗi buổi một dòng, báo lỗi thì mỗi câu và loại lỗi một dòng; gửi lại là ghi đè và mở lại
router.post(
  '/feedback',
  requireUser,
  handle(async (req, res) => {
    const input = parseFeedback(req.body);
    if (typeof input === 'string') return res.status(400).json({ error: input });
    if (isRateLimited(`feedback:${req.user!.id}`, FEEDBACK.userLimit)) {
      return res.status(429).json({ error: 'Bạn gửi nhanh quá, chờ một chút' });
    }
    await db.execute(
      `INSERT INTO interview_feedback (user_id, session_id, kind, question_id, label, rating, score, reason, message)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE rating = VALUES(rating), score = VALUES(score),
         message = VALUES(message), status = 'new'`,
      [
        req.user!.id,
        input.sessionId,
        input.kind,
        input.questionId,
        input.label,
        input.rating,
        input.score,
        input.reason,
        input.message,
      ],
    );
    res.status(204).end();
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

// câu hỏi phỏng vấn gắn với một bài blog
router.get(
  '/for-post/:slug',
  handle(async (req, res) => {
    const [[post]] = await db.execute<RowDataPacket[]>(
      "SELECT title FROM posts WHERE slug = ? AND status = 'published'",
      [String(req.params.slug)],
    );
    if (!post) return res.json({ items: [] });
    const [rows] = await db.query<(RowDataPacket & { title: string; path: string })[]>(
      `SELECT q.title, CONCAT(t.slug, '/', s.slug, '/', q.slug) AS path FROM ${PUBLISHED}
       WHERE q.status = 'published'`,
    );
    res.json({ items: related(post.title, rows, (row) => row.title, INTERVIEW.relatedSize) });
  }),
);

export default router;
