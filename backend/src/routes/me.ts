import { Router, type NextFunction, type Request, type Response } from 'express';
import type { RowDataPacket } from 'mysql2';
import crypto from 'crypto';
import db from '~/db';
import { loadUser, requireUser } from '~/auth';
import { BRIEF, clampLimit, withTags } from '~/controllers/posts';
import { ME, NAME_MAX, PAGINATION } from '~/config/constants';

const router = Router();

router.use(loadUser, requireUser);

router.patch('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const name = String(req.body?.name ?? '')
      .trim()
      .replace(/\s+/g, ' ');
    if (name.length < 1 || name.length > NAME_MAX) {
      return res.status(400).json({ error: `Tên hiển thị dài 1-${NAME_MAX} ký tự` });
    }
    await db.execute('UPDATE users SET name = ? WHERE id = ?', [name, req.user!.id]);
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

router.get('/notify', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const [[sub]] = await db.query<RowDataPacket[]>('SELECT user_id FROM notify_subs WHERE user_id = ?', [userId]);
    const [topics] = await db.query<RowDataPacket[]>('SELECT tag FROM notify_topics WHERE user_id = ? ORDER BY tag', [
      userId,
    ]);
    res.json({
      status: sub ? 'active' : 'off',
      topics: topics.map((topic) => topic.tag),
      email: req.user!.email,
    });
  } catch (e) {
    next(e);
  }
});

router.put('/notify', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;

    if (!req.body?.enabled) {
      await db.execute('DELETE FROM notify_topics WHERE user_id = ?', [userId]);
      await db.execute('DELETE FROM notify_subs WHERE user_id = ?', [userId]);
      return res.json({ status: 'off', topics: [] });
    }

    const requested = Array.isArray(req.body.topics) ? req.body.topics : [];
    const asked = [...new Set(requested.map(String))].slice(0, ME.notifyTopicsMax);
    if (!asked.length) return res.status(400).json({ error: 'Chọn ít nhất một chủ đề' });

    const [validTags] = await db.query<RowDataPacket[]>('SELECT name FROM tags WHERE name IN (?)', [asked]);
    const topics = validTags.map((tag) => tag.name);
    if (!topics.length) return res.status(400).json({ error: 'Chủ đề không hợp lệ' });

    const [[existing]] = await db.query<RowDataPacket[]>('SELECT user_id FROM notify_subs WHERE user_id = ?', [userId]);
    if (!existing) {
      const token = crypto.randomBytes(ME.notifyTokenBytes).toString('hex');
      await db.execute('INSERT INTO notify_subs (user_id, token, confirmed_at) VALUES (?, ?, NOW())', [userId, token]);
    }

    await db.execute('DELETE FROM notify_topics WHERE user_id = ?', [userId]);
    for (const tag of topics) {
      await db.execute('INSERT INTO notify_topics (user_id, tag) VALUES (?, ?)', [userId, tag]);
    }
    res.json({ status: 'active', topics });
  } catch (e) {
    next(e);
  }
});

router.get('/comments', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const [rows] = await db.execute<RowDataPacket[]>(
      `SELECT c.id, c.body, c.status, c.created_at AS createdAt, p.slug, p.title
       FROM comments c JOIN posts p ON p.id = c.post_id
       WHERE c.user_id = ? ORDER BY c.created_at DESC LIMIT ${ME.commentsLimit}`,
      [req.user!.id],
    );
    res.json({ items: rows });
  } catch (e) {
    next(e);
  }
});

router.get('/history', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const [rows] = await db.execute<RowDataPacket[]>(
      `SELECT p.slug, p.title, h.read_count AS readCount, h.last_read_at AS lastReadAt
       FROM reading_history h JOIN posts p ON p.id = h.post_id
       WHERE h.user_id = ? ORDER BY h.last_read_at DESC LIMIT ${ME.historyLimit}`,
      [req.user!.id],
    );
    res.json({ items: rows });
  } catch (e) {
    next(e);
  }
});

router.post('/read', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const [[post]] = await db.query<RowDataPacket[]>("SELECT id FROM posts WHERE slug = ? AND status = 'published'", [
      String(req.body?.slug || ''),
    ]);
    if (!post) return res.status(404).json({ error: 'Post not found' });

    await db.execute(
      `INSERT INTO reading_history (user_id, post_id) VALUES (?,?)
       ON DUPLICATE KEY UPDATE read_count = read_count + 1, last_read_at = NOW()`,
      [req.user!.id, post.id],
    );
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

router.get('/saved', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const [rows] = await db.execute<RowDataPacket[]>(
      `SELECT ${BRIEF} FROM saved_posts s JOIN posts p ON p.id = s.post_id
       WHERE s.user_id = ? AND p.status = 'published' ORDER BY s.saved_at DESC`,
      [req.user!.id],
    );
    res.json({ items: rows });
  } catch (e) {
    next(e);
  }
});

router.put('/saved/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    await db.execute('INSERT IGNORE INTO saved_posts (user_id, post_id) SELECT ?, id FROM posts WHERE id = ?', [
      req.user!.id,
      req.params.id as string,
    ]);
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

router.delete('/saved/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    await db.execute('DELETE FROM saved_posts WHERE user_id = ? AND post_id = ?', [
      req.user!.id,
      req.params.id as string,
    ]);
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

router.post('/saved/sync', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const requested = Array.isArray(req.body?.ids) ? req.body.ids : [];
    const ids = requested.map(String).slice(0, ME.savedSyncMax);

    if (ids.length) {
      await db.query('INSERT IGNORE INTO saved_posts (user_id, post_id) SELECT ?, id FROM posts WHERE id IN (?)', [
        userId,
        ids,
      ]);
    }
    const [rows] = await db.execute<RowDataPacket[]>('SELECT post_id AS id FROM saved_posts WHERE user_id = ?', [
      userId,
    ]);
    res.json({ ids: rows.map((row) => row.id) });
  } catch (e) {
    next(e);
  }
});

router.get('/for-you', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const limit = clampLimit(req.query.limit, PAGINATION.forYouDefault, PAGINATION.forYouMax);

    const [weightRows] = await db.execute<RowDataPacket[]>(
      `SELECT t.tag, SUM(w.weight) AS weight FROM post_tags t JOIN (
         SELECT post_id, read_count AS weight FROM reading_history WHERE user_id = ?
         UNION ALL SELECT post_id, ${ME.savedWeight} FROM saved_posts WHERE user_id = ?) w ON w.post_id = t.post_id
       GROUP BY t.tag`,
      [userId, userId],
    );
    const tagWeight = Object.fromEntries(weightRows.map((row) => [row.tag, Number(row.weight)]));

    const [rows] = await db.execute<RowDataPacket[]>(
      `SELECT ${BRIEF} FROM posts p WHERE p.status = 'published'
       AND p.id NOT IN (SELECT post_id FROM reading_history WHERE user_id = ?)
       ORDER BY p.created_at DESC LIMIT ${ME.forYouCandidates}`,
      [userId],
    );
    const posts = await withTags(rows);

    // Rows arrive newest first, so the recency bonus (below 1) only breaks ties in favour of newer posts.
    const scored = posts.map((post, index) => {
      const tagScore = post.tags.reduce((sum: number, tag: string) => sum + (tagWeight[tag] || 0), 0);
      const recencyBonus = (posts.length - index) / posts.length;
      return { ...post, score: tagScore + recencyBonus };
    });
    scored.sort((a, b) => b.score - a.score);

    const items = scored.slice(0, limit).map(({ score, ...post }) => post);
    res.json({ items, personalized: weightRows.length > 0 });
  } catch (e) {
    next(e);
  }
});

export default router;
