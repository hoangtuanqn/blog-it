import { Router, type NextFunction, type Request, type Response } from 'express';
import type { ResultSetHeader, RowDataPacket } from 'mysql2';
import db from '../db';
import { loadUser, requireUser, requireAdmin } from '../auth';

const router = Router();

router.use(loadUser);

// raise COMMENT_MAX only after comments.body is TEXT (VARCHAR(1000) in the first schema), see schema.sql
const MAX_LEN = Number(process.env.COMMENT_MAX) || 1000, PER_MINUTE = 5;
const cleanBody = (b: unknown) => (typeof b === 'string' ? b.trim() : '');
const postIdOf = async (slug: string) => (await db.execute<RowDataPacket[]>("SELECT id FROM posts WHERE slug = ? AND status = 'published'", [slug]))[0][0]?.id;

// threads of one level: top-level comments newest first, replies oldest first under them
router.get('/posts/:slug/comments', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const pid = await postIdOf(req.params.slug as string);
    if (!pid) return res.status(404).json({ error: 'Post not found' });
    const [rows] = await db.execute<RowDataPacket[]>(
      `SELECT c.id, c.parent_id AS parentId, c.body, c.created_at AS createdAt, c.user_id AS userId, u.name, u.picture
       FROM comments c JOIN users u ON u.id = c.user_id WHERE c.post_id = ? AND c.status = 'visible' ORDER BY c.created_at`, [pid]);
    const items = rows.map((r) => ({ id: r.id, parentId: r.parentId, body: r.body, createdAt: r.createdAt, author: { name: r.name, picture: r.picture }, mine: req.user?.id === r.userId }));
    const top = items.filter((c) => !c.parentId).reverse();
    const tree = top.map((c) => ({ ...c, replies: items.filter((r) => r.parentId === c.id) }));
    // replies of a hidden parent are not shown, so they are not counted either
    res.json({ items: tree, total: tree.reduce((n, c) => n + 1 + c.replies.length, 0), max: MAX_LEN });
  } catch (e) { next(e); }
});

router.post('/posts/:slug/comments', requireUser, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = cleanBody(req.body?.body);
    if (!body || body.length > MAX_LEN) return res.status(400).json({ error: `Comment must be 1-${MAX_LEN} characters` });
    const pid = await postIdOf(req.params.slug as string);
    if (!pid) return res.status(404).json({ error: 'Post not found' });
    const [[recent]] = await db.query<RowDataPacket[]>('SELECT COUNT(*) n FROM comments WHERE user_id = ? AND created_at > DATE_SUB(NOW(), INTERVAL 1 MINUTE)', [req.user!.id]);
    if (recent.n >= PER_MINUTE) return res.status(429).json({ error: 'Too many comments, try again in a minute' });
    let parent = null;
    if (req.body.parentId) {
      const [[p]] = await db.query<RowDataPacket[]>("SELECT id, parent_id FROM comments WHERE id = ? AND post_id = ? AND status = 'visible'", [Number(req.body.parentId), pid]);
      if (!p || p.parent_id) return res.status(400).json({ error: 'Can only reply to a top-level comment of this post' });
      parent = p.id;
    }
    const [r] = await db.execute<ResultSetHeader>('INSERT INTO comments (post_id, user_id, parent_id, body) VALUES (?,?,?,?)', [pid, req.user!.id, parent, body]);
    res.status(201).json({ id: r.insertId });
  } catch (e) { next(e); }
});

const ownOrAdmin = async (req: Request, res: Response) => {
  const [[c]] = await db.query<RowDataPacket[]>('SELECT id, user_id FROM comments WHERE id = ?', [Number(req.params.id)]);
  if (!c) { res.status(404).json({ error: 'Not found' }); return null; }
  if (c.user_id !== req.user!.id && !req.user!.isAdmin) { res.status(403).json({ error: 'Forbidden' }); return null; }
  return c;
};

router.patch('/comments/:id', requireUser, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = cleanBody(req.body?.body);
    if (!body || body.length > MAX_LEN) return res.status(400).json({ error: `Comment must be 1-${MAX_LEN} characters` });
    const c = await ownOrAdmin(req, res); if (!c) return;
    if (c.user_id !== req.user!.id) return res.status(403).json({ error: 'Only the author can edit' });
    await db.execute('UPDATE comments SET body = ?, updated_at = NOW() WHERE id = ?', [body, c.id]);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

router.delete('/comments/:id', requireUser, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const c = await ownOrAdmin(req, res); if (!c) return;
    await db.execute('DELETE FROM comments WHERE id = ?', [c.id]); // replies go with it (FK cascade)
    res.json({ ok: true });
  } catch (e) { next(e); }
});

router.post('/comments/:id/report', requireUser, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const [[c]] = await db.query<RowDataPacket[]>("SELECT id FROM comments WHERE id = ? AND status = 'visible'", [Number(req.params.id)]);
    if (!c) return res.status(404).json({ error: 'Not found' });
    await db.execute('INSERT IGNORE INTO comment_reports (comment_id, user_id, reason) VALUES (?,?,?)', [c.id, req.user!.id, String(req.body?.reason || '').slice(0, 255)]);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

router.get('/admin/reports', requireUser, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const [rows] = await db.query<RowDataPacket[]>(
      `SELECT c.id, c.body, c.status, p.slug, u.name, COUNT(r.id) AS reports, MAX(r.created_at) AS lastReportAt
       FROM comment_reports r JOIN comments c ON c.id = r.comment_id JOIN posts p ON p.id = c.post_id JOIN users u ON u.id = c.user_id
       GROUP BY c.id ORDER BY lastReportAt DESC LIMIT 100`);
    res.json({ items: rows });
  } catch (e) { next(e); }
});

router.post('/admin/comments/:id/status', requireUser, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const status = req.body?.status === 'hidden' ? 'hidden' : 'visible';
    await db.execute('UPDATE comments SET status = ? WHERE id = ?', [status, Number(req.params.id)]);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// "dismiss": the reports were unfounded, drop them and keep the comment
router.post('/admin/comments/:id/dismiss', requireUser, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    await db.execute('DELETE FROM comment_reports WHERE comment_id = ?', [Number(req.params.id)]);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

export default router;
