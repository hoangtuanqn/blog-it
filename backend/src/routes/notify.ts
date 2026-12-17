import { Router, type NextFunction, type Request, type Response } from 'express';
import type { RowDataPacket } from 'mysql2';
import db from '~/db';
import { NOTIFY_TOKEN_PATTERN } from '~/config/constants';

const router = Router();

function tokenOf(req: Request) {
  const token = String(req.query.token || req.body?.token || '');
  return NOTIFY_TOKEN_PATTERN.test(token) ? token : null;
}

router.post('/unsubscribe', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = tokenOf(req);
    if (!token) return res.status(400).json({ error: 'Liên kết không hợp lệ' });

    const [[sub]] = await db.query<RowDataPacket[]>('SELECT user_id FROM notify_subs WHERE token = ?', [token]);
    if (sub) {
      await db.execute('DELETE FROM notify_topics WHERE user_id = ?', [sub.user_id]);
      await db.execute('DELETE FROM notify_subs WHERE user_id = ?', [sub.user_id]);
    }
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

export default router;
