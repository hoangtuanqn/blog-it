import { Router, type NextFunction, type Request, type Response } from 'express';
import type { RowDataPacket } from 'mysql2';
import db from '~/db';
import { COFFEE, RATE_LIMIT } from '~/config/constants';
import { env } from '~/config/env';
import { isCoffeeCode } from '~/services/coffee';
import { clientIp, isRateLimited } from '~/services/rateLimit';

const router = Router();

const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

router.get('/', (req, res) => {
  const { bank, account, holder } = env.coffee;
  if (!bank || !account || !holder) return res.status(404).json({ error: 'Chưa cấu hình tài khoản nhận' });
  const image = `${COFFEE.qrUrl}/${encodeURIComponent(bank)}-${encodeURIComponent(account)}-${COFFEE.template}.png`;
  res.json({ bank, account, holder, qr: `${image}?${new URLSearchParams({ accountName: holder })}` });
});

router.put('/:code', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const code = String(req.params.code);
    const name = text(req.body?.name);
    const message = text(req.body?.message);
    if (!isCoffeeCode(code) || name.length > COFFEE.nameMax || message.length > COFFEE.messageMax) {
      return res.status(400).json({ error: 'Tên hoặc lời nhắn dài quá' });
    }
    if (isRateLimited(`coffee:${clientIp(req)}`, RATE_LIMIT.coffee)) {
      return res.status(429).json({ error: 'Bạn gửi hơi nhiều, thử lại sau nhé' });
    }
    // tiền đã vào thì không cho sửa nữa
    await db.execute(
      `INSERT INTO coffees (code, name, message) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE name = IF(paid_at IS NULL, VALUES(name), name),
         message = IF(paid_at IS NULL, VALUES(message), message)`,
      [code, name, message],
    );
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

router.get('/:code', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const [[row]] = await db.execute<RowDataPacket[]>(
      'SELECT amount FROM coffees WHERE code = ? AND paid_at IS NOT NULL',
      [String(req.params.code)],
    );
    res.json({ paid: Boolean(row), amount: row?.amount ?? null });
  } catch (e) {
    next(e);
  }
});

export default router;
