import { Router, type NextFunction, type Request, type Response } from 'express';
import type { ResultSetHeader, RowDataPacket } from 'mysql2';
import db from '~/db';
import { loadUser, requireUser, requireAdmin } from '~/auth';
import { env } from '~/config/env';
import { ADMIN_REPORTS_LIMIT, COMMENTS_PER_MINUTE, REPORT_REASON_MAX } from '~/config/constants';

const router = Router();

router.use(loadUser);

const cleanBody = (body: unknown) => (typeof body === 'string' ? body.trim() : '');

async function postIdOf(slug: string) {
  const [rows] = await db.execute<RowDataPacket[]>("SELECT id FROM posts WHERE slug = ? AND status = 'published'", [
    slug,
  ]);
  return rows[0]?.id;
}

function invalidBodyError() {
  return { error: `Comment must be 1-${env.commentMax} characters` };
}

function isValidBody(body: string) {
  return body.length > 0 && body.length <= env.commentMax;
}

router.get('/posts/:slug/comments', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const postId = await postIdOf(req.params.slug as string);
    if (!postId) return res.status(404).json({ error: 'Post not found' });

    const [rows] = await db.execute<RowDataPacket[]>(
      `SELECT c.id, c.parent_id AS parentId, c.body, c.created_at AS createdAt, c.user_id AS userId, u.name, u.picture
       FROM comments c JOIN users u ON u.id = c.user_id
       WHERE c.post_id = ? AND c.status = 'visible' ORDER BY c.created_at`,
      [postId],
    );

    const items = rows.map((row) => ({
      id: row.id,
      parentId: row.parentId,
      body: row.body,
      createdAt: row.createdAt,
      author: { name: row.name, picture: row.picture },
      mine: req.user?.id === row.userId,
    }));
    const topLevel = items.filter((item) => !item.parentId).reverse();
    const tree = topLevel.map((item) => ({
      ...item,
      replies: items.filter((reply) => reply.parentId === item.id),
    }));
    const total = tree.reduce((count, item) => count + 1 + item.replies.length, 0);

    res.json({ items: tree, total, max: env.commentMax });
  } catch (e) {
    next(e);
  }
});

router.post('/posts/:slug/comments', requireUser, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = cleanBody(req.body?.body);
    if (!isValidBody(body)) return res.status(400).json(invalidBodyError());

    const postId = await postIdOf(req.params.slug as string);
    if (!postId) return res.status(404).json({ error: 'Post not found' });

    const [[recent]] = await db.query<RowDataPacket[]>(
      'SELECT COUNT(*) n FROM comments WHERE user_id = ? AND created_at > DATE_SUB(NOW(), INTERVAL 1 MINUTE)',
      [req.user!.id],
    );
    if (recent.n >= COMMENTS_PER_MINUTE) {
      return res.status(429).json({ error: 'Too many comments, try again in a minute' });
    }

    let parentId = null;
    if (req.body.parentId) {
      const [[parent]] = await db.query<RowDataPacket[]>(
        "SELECT id, parent_id FROM comments WHERE id = ? AND post_id = ? AND status = 'visible'",
        [Number(req.body.parentId), postId],
      );
      if (!parent || parent.parent_id) {
        return res.status(400).json({ error: 'Can only reply to a top-level comment of this post' });
      }
      parentId = parent.id;
    }

    const [result] = await db.execute<ResultSetHeader>(
      'INSERT INTO comments (post_id, user_id, parent_id, body) VALUES (?,?,?,?)',
      [postId, req.user!.id, parentId, body],
    );
    res.status(201).json({ id: result.insertId });
  } catch (e) {
    next(e);
  }
});

async function findOwnedComment(req: Request, res: Response) {
  const [[comment]] = await db.query<RowDataPacket[]>('SELECT id, user_id FROM comments WHERE id = ?', [
    Number(req.params.id),
  ]);
  if (!comment) {
    res.status(404).json({ error: 'Not found' });
    return null;
  }
  if (comment.user_id !== req.user!.id && !req.user!.isAdmin) {
    res.status(403).json({ error: 'Forbidden' });
    return null;
  }
  return comment;
}

router.patch('/comments/:id', requireUser, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = cleanBody(req.body?.body);
    if (!isValidBody(body)) return res.status(400).json(invalidBodyError());

    const comment = await findOwnedComment(req, res);
    if (!comment) return;
    if (comment.user_id !== req.user!.id) {
      return res.status(403).json({ error: 'Only the author can edit' });
    }

    await db.execute('UPDATE comments SET body = ?, updated_at = NOW() WHERE id = ?', [body, comment.id]);
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

router.delete('/comments/:id', requireUser, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const comment = await findOwnedComment(req, res);
    if (!comment) return;

    await db.execute('DELETE FROM comments WHERE id = ?', [comment.id]);
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

router.post('/comments/:id/report', requireUser, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const [[comment]] = await db.query<RowDataPacket[]>("SELECT id FROM comments WHERE id = ? AND status = 'visible'", [
      Number(req.params.id),
    ]);
    if (!comment) return res.status(404).json({ error: 'Not found' });

    const reason = String(req.body?.reason || '').slice(0, REPORT_REASON_MAX);
    await db.execute('INSERT IGNORE INTO comment_reports (comment_id, user_id, reason) VALUES (?,?,?)', [
      comment.id,
      req.user!.id,
      reason,
    ]);
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

router.get('/admin/reports', requireUser, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const [rows] = await db.query<RowDataPacket[]>(
      `SELECT c.id, c.body, c.status, p.slug, u.name, COUNT(r.id) AS reports, MAX(r.created_at) AS lastReportAt
       FROM comment_reports r
       JOIN comments c ON c.id = r.comment_id
       JOIN posts p ON p.id = c.post_id
       JOIN users u ON u.id = c.user_id
       GROUP BY c.id ORDER BY lastReportAt DESC LIMIT ?`,
      [ADMIN_REPORTS_LIMIT],
    );
    res.json({ items: rows });
  } catch (e) {
    next(e);
  }
});

router.post(
  '/admin/comments/:id/status',
  requireUser,
  requireAdmin,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const status = req.body?.status === 'hidden' ? 'hidden' : 'visible';
      await db.execute('UPDATE comments SET status = ? WHERE id = ?', [status, Number(req.params.id)]);
      res.json({ ok: true });
    } catch (e) {
      next(e);
    }
  },
);

router.post(
  '/admin/comments/:id/dismiss',
  requireUser,
  requireAdmin,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      await db.execute('DELETE FROM comment_reports WHERE comment_id = ?', [Number(req.params.id)]);
      res.json({ ok: true });
    } catch (e) {
      next(e);
    }
  },
);

export default router;
