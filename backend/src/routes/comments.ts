import { vipColumn } from '~/services/vip';
import { Router, type NextFunction, type Request, type Response } from 'express';
import type { ResultSetHeader, RowDataPacket } from 'mysql2';
import db from '~/db';
import { loadUser, requireUser, requireAdmin } from '~/auth';
import { buildCommentTree } from '~/services/commentTree';
import { findBannedWords, findSuspiciousWords } from '~/services/wordFilter';
import { env } from '~/config/env';
import { COMMENTS_PER_MINUTE, REPORT_REASON_MAX } from '~/config/constants';

const router = Router();

router.use(loadUser);

const cleanBody = (body: unknown) => (typeof body === 'string' ? body.normalize('NFC').trim() : '');

async function postIdOf(slug: string) {
  const [rows] = await db.execute<RowDataPacket[]>("SELECT id FROM posts WHERE slug = ? AND status = 'published'", [
    slug,
  ]);
  return rows[0]?.id;
}

function findBodyError(body: string) {
  if (!body.length || body.length > env.commentMax) {
    return { error: `Comment must be 1-${env.commentMax} characters` };
  }
  const banned = findBannedWords(body);
  if (!banned.length) return null;
  return { error: `Bình luận có từ không phù hợp: ${quoteWords(banned)}. Bạn sửa lại rồi gửi nhé.`, banned };
}

const quoteWords = (matches: { word: string }[]) => [...new Set(matches.map(({ word }) => `“${word}”`))].join(', ');

function reviewWarning(suspicious: { word: string; start: number }[]) {
  const error = `Bình luận có từ bị nghi ngờ: ${quoteWords(suspicious)}. Bạn sửa lại, hoặc bấm “Vẫn gửi” để quản trị viên duyệt.`;
  return { error, suspicious };
}

router.get('/posts/:slug/comments', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const postId = await postIdOf(req.params.slug as string);
    if (!postId) return res.status(404).json({ error: 'Post not found' });

    const [rows] = await db.execute<RowDataPacket[]>(
      `SELECT c.id, c.parent_id AS parentId, c.body, c.status, c.created_at AS createdAt, c.user_id AS userId, u.name, u.picture,
         ${vipColumn('u.id')}
       FROM comments c JOIN users u ON u.id = c.user_id
       WHERE c.post_id = ? AND (c.status = 'visible' OR c.user_id = ?)
       ORDER BY c.created_at`,
      [postId, req.user?.id ?? 0],
    );

    const { tree, total } = buildCommentTree(rows, req.user?.id);

    res.json({ items: tree, total, max: env.commentMax });
  } catch (e) {
    next(e);
  }
});

router.post('/posts/:slug/comments', requireUser, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = cleanBody(req.body?.body);
    const bodyError = findBodyError(body);
    if (bodyError) return res.status(400).json(bodyError);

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

    const suspicious = findSuspiciousWords(body);
    if (suspicious.length && !req.body.confirmReview) return res.status(422).json(reviewWarning(suspicious));
    const status = suspicious.length ? 'pending' : 'visible';

    const [result] = await db.execute<ResultSetHeader>(
      'INSERT INTO comments (post_id, user_id, parent_id, body, status) VALUES (?,?,?,?,?)',
      [postId, req.user!.id, parentId, body, status],
    );
    res.status(201).json({ id: result.insertId, pending: status === 'pending' });
  } catch (e) {
    next(e);
  }
});

async function findOwnedComment(req: Request, res: Response) {
  const [[comment]] = await db.query<RowDataPacket[]>('SELECT id, user_id, status FROM comments WHERE id = ?', [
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
    const bodyError = findBodyError(body);
    if (bodyError) return res.status(400).json(bodyError);

    const comment = await findOwnedComment(req, res);
    if (!comment) return;
    if (comment.user_id !== req.user!.id) {
      return res.status(403).json({ error: 'Only the author can edit' });
    }

    const suspicious = findSuspiciousWords(body);
    if (suspicious.length && !req.body.confirmReview) return res.status(422).json(reviewWarning(suspicious));
    // A comment the admin hid stays hidden whatever its new text says.
    const status = suspicious.length && comment.status === 'visible' ? 'pending' : comment.status;

    await db.execute('UPDATE comments SET body = ?, status = ?, updated_at = NOW() WHERE id = ?', [
      body,
      status,
      comment.id,
    ]);
    res.json({ ok: true, pending: status === 'pending' });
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
