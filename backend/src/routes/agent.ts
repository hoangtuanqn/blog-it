import { Router, type NextFunction, type Request, type Response } from 'express';
import type { RowDataPacket } from 'mysql2';
import { errors } from 'jose';
import db from '~/db';
import { BRIEF, withTags } from '~/controllers/posts';
import { verifyAccessToken } from '~/services/agentOauth';

const router = Router();

const requireScope = (scope: string) => async (req: Request, res: Response, next: NextFunction) => {
  const bearer = /^Bearer (.+)$/.exec(req.headers.authorization ?? '')?.[1];
  const unauthorized = (error: string, status: number) =>
    res.status(status).set('WWW-Authenticate', `Bearer error="${error}", scope="${scope}"`).json({ error });
  if (!bearer) return unauthorized('invalid_request', 401);

  try {
    const token = await verifyAccessToken(bearer);
    if (!token.scope.includes(scope)) return unauthorized('insufficient_scope', 403);
    res.locals.userId = token.userId;
    next();
  } catch (err) {
    if (err instanceof errors.JOSEError) return unauthorized('invalid_token', 401);
    next(err);
  }
};

router.get('/saved', requireScope('saved:read'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const [rows] = await db.execute<RowDataPacket[]>(
      `SELECT ${BRIEF} FROM saved_posts s JOIN posts p ON p.id = s.post_id
       WHERE s.user_id = ? AND p.status = 'published' ORDER BY s.saved_at DESC`,
      [res.locals.userId],
    );
    res.json({ items: await withTags(rows) });
  } catch (e) {
    next(e);
  }
});

export default router;
