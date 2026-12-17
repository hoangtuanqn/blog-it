import { Router, type NextFunction, type Request, type Response } from 'express';
import type { RowDataPacket } from 'mysql2';
import crypto from 'crypto';
import db from '../db';
import { loadUser, requireUser } from '../auth';
import { BRIEF, withTags } from '../controllers/posts';

const router = Router();

router.use(loadUser, requireUser);

router.patch('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const name = String(req.body?.name ?? '').trim().replace(/\s+/g, ' ');
    if (name.length < 1 || name.length > 60) return res.status(400).json({ error: 'Tên hiển thị dài 1-60 ký tự' });
    await db.execute('UPDATE users SET name = ? WHERE id = ?', [name, req.user!.id]);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// topic email notifications: opt-in only (a row = the user ticked the box while logged in); status off | active
router.get('/notify', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const [[s]] = await db.query<RowDataPacket[]>('SELECT user_id FROM notify_subs WHERE user_id = ?', [req.user!.id]);
    const [t] = await db.query<RowDataPacket[]>('SELECT tag FROM notify_topics WHERE user_id = ? ORDER BY tag', [req.user!.id]);
    res.json({ status: s ? 'active' : 'off', topics: t.map((r) => r.tag), email: req.user!.email });
  } catch (e) { next(e); }
});

router.put('/notify', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const uid = req.user!.id;
    if (!req.body?.enabled) {
      await db.execute('DELETE FROM notify_topics WHERE user_id = ?', [uid]);
      await db.execute('DELETE FROM notify_subs WHERE user_id = ?', [uid]);
      return res.json({ status: 'off', topics: [] });
    }
    const asked = [...new Set((Array.isArray(req.body.topics) ? req.body.topics : []).map(String))].slice(0, 30);
    if (!asked.length) return res.status(400).json({ error: 'Chọn ít nhất một chủ đề' });
    const [ok] = await db.query<RowDataPacket[]>('SELECT name FROM tags WHERE name IN (?)', [asked]);
    const topics = ok.map((r) => r.name);
    if (!topics.length) return res.status(400).json({ error: 'Chủ đề không hợp lệ' });

    const [[s]] = await db.query<RowDataPacket[]>('SELECT user_id FROM notify_subs WHERE user_id = ?', [uid]);
    // the user is logged in with a Google-verified email, so ticking the box is the consent: no confirmation mail
    if (!s) await db.execute('INSERT INTO notify_subs (user_id, token, confirmed_at) VALUES (?, ?, NOW())', [uid, crypto.randomBytes(16).toString('hex')]);
    await db.execute('DELETE FROM notify_topics WHERE user_id = ?', [uid]);
    for (const tag of topics) await db.execute('INSERT INTO notify_topics (user_id, tag) VALUES (?, ?)', [uid, tag]);
    res.json({ status: 'active', topics });
  } catch (e) { next(e); }
});

router.get('/comments', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const [rows] = await db.execute<RowDataPacket[]>(
      `SELECT c.id, c.body, c.status, c.created_at AS createdAt, p.slug, p.title FROM comments c JOIN posts p ON p.id = c.post_id
       WHERE c.user_id = ? ORDER BY c.created_at DESC LIMIT 50`, [req.user!.id]);
    res.json({ items: rows });
  } catch (e) { next(e); }
});

router.get('/history', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const [rows] = await db.execute<RowDataPacket[]>(
      `SELECT p.slug, p.title, h.read_count AS readCount, h.last_read_at AS lastReadAt FROM reading_history h JOIN posts p ON p.id = h.post_id
       WHERE h.user_id = ? ORDER BY h.last_read_at DESC LIMIT 30`, [req.user!.id]);
    res.json({ items: rows });
  } catch (e) { next(e); }
});

// called when a logged-in reader opens a post
router.post('/read', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const [[p]] = await db.query<RowDataPacket[]>("SELECT id FROM posts WHERE slug = ? AND status = 'published'", [String(req.body?.slug || '')]);
    if (!p) return res.status(404).json({ error: 'Post not found' });
    await db.execute(
      'INSERT INTO reading_history (user_id, post_id) VALUES (?,?) ON DUPLICATE KEY UPDATE read_count = read_count + 1, last_read_at = NOW()',
      [req.user!.id, p.id]
    );
    res.json({ ok: true });
  } catch (e) { next(e); }
});

router.get('/saved', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const [rows] = await db.execute<RowDataPacket[]>(
      `SELECT ${BRIEF} FROM saved_posts s JOIN posts p ON p.id = s.post_id WHERE s.user_id = ? AND p.status = 'published' ORDER BY s.saved_at DESC`, [req.user!.id]);
    res.json({ items: rows });
  } catch (e) { next(e); }
});

router.put('/saved/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    await db.execute('INSERT IGNORE INTO saved_posts (user_id, post_id) SELECT ?, id FROM posts WHERE id = ?', [req.user!.id, req.params.id as string]);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

router.delete('/saved/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    await db.execute('DELETE FROM saved_posts WHERE user_id = ? AND post_id = ?', [req.user!.id, req.params.id as string]);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// uploads the localStorage "saved" list after login (union with what the account already has)
router.post('/saved/sync', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const ids = (Array.isArray(req.body?.ids) ? req.body.ids : []).map(String).slice(0, 200);
    if (ids.length) await db.query('INSERT IGNORE INTO saved_posts (user_id, post_id) SELECT ?, id FROM posts WHERE id IN (?)', [req.user!.id, ids]);
    const [rows] = await db.execute<RowDataPacket[]>('SELECT post_id AS id FROM saved_posts WHERE user_id = ?', [req.user!.id]);
    res.json({ ids: rows.map((r) => r.id) });
  } catch (e) { next(e); }
});

// rule-based "for you": tags of what the reader read (weighted by read_count) and saved, plus a small recency bonus
router.get('/for-you', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const limit = Math.min(Math.max(parseInt(String(req.query.limit)) || 6, 1), 20);
    const [w] = await db.execute<RowDataPacket[]>(
      `SELECT t.tag, SUM(w.weight) AS weight FROM post_tags t JOIN (
         SELECT post_id, read_count AS weight FROM reading_history WHERE user_id = ?
         UNION ALL SELECT post_id, 2 FROM saved_posts WHERE user_id = ?) w ON w.post_id = t.post_id GROUP BY t.tag`,
      [req.user!.id, req.user!.id]);
    const weight = Object.fromEntries(w.map((r) => [r.tag, Number(r.weight)]));
    const [rows] = await db.execute<RowDataPacket[]>(
      `SELECT ${BRIEF} FROM posts p WHERE p.status = 'published'
       AND p.id NOT IN (SELECT post_id FROM reading_history WHERE user_id = ?) ORDER BY p.created_at DESC LIMIT 100`, [req.user!.id]);
    const posts = await withTags(rows); // newest first, so equal scores keep the newer post on top
    const scored = posts.map((p, i) => ({ ...p, score: p.tags.reduce((s: number, t: string) => s + (weight[t] || 0), 0) + (posts.length - i) / posts.length }));
    scored.sort((a, b) => b.score - a.score);
    res.json({ items: scored.slice(0, limit).map(({ score, ...p }) => p), personalized: w.length > 0 });
  } catch (e) { next(e); }
});

export default router;
