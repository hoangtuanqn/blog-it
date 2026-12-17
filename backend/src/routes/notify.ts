// Public token endpoints for the emails (no login needed). The token lives in the email link.
import { Router, type NextFunction, type Request, type Response } from 'express';
import type { RowDataPacket } from 'mysql2';
import db from '../db';

const router = Router();

const tokenOf = (req: Request) => { const t = String(req.query.token || req.body?.token || ''); return /^[a-f0-9]{32}$/.test(t) ? t : null; };

// also the RFC 8058 one-click target (mail clients POST here with the token in the query string)
router.post('/unsubscribe', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const t = tokenOf(req);
    if (!t) return res.status(400).json({ error: 'Liên kết không hợp lệ' });
    const [[s]] = await db.query<RowDataPacket[]>('SELECT user_id FROM notify_subs WHERE token = ?', [t]);
    if (s) {
      await db.execute('DELETE FROM notify_topics WHERE user_id = ?', [s.user_id]);
      await db.execute('DELETE FROM notify_subs WHERE user_id = ?', [s.user_id]);
    }
    res.json({ ok: true }); // same answer whether or not it existed: already unsubscribed is fine
  } catch (e) { next(e); }
});

export default router;
