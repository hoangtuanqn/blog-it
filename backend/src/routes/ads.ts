import { Router, type NextFunction, type Request, type Response } from 'express';
import db from '~/db';
import { clientIp, isRateLimited } from '~/services/rateLimit';
import { RATE_LIMIT } from '~/config/constants';

const router = Router();

router.post('/:id/click', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    // bấm liên tục từ một máy không được làm phồng số liệu
    if (!isRateLimited(`ad-click:${clientIp(req)}:${id}`, RATE_LIMIT.adClick)) {
      await db.execute('UPDATE ads SET clicks = clicks + 1 WHERE id = ? AND active = 1', [id || 0]);
    }
    res.status(204).end();
  } catch (e) {
    next(e);
  }
});

export default router;
