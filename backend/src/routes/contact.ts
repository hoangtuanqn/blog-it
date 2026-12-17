import { Router, type NextFunction, type Request, type Response } from 'express';
import db from '~/db';
import { env } from '~/config/env';
import { sendContact } from '~/mail';
import { clientIp, isRateLimited } from '~/services/rateLimit';
import { CONTACT_MESSAGE_MAX, EMAIL_MAX, EMAIL_PATTERN, NAME_MAX, RATE_LIMIT } from '~/config/constants';

const router = Router();

const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    // honeypot: bot điền ô ẩn, trả ok để không lộ là đã bị chặn
    if (req.body?.website) return res.json({ ok: true });

    const name = text(req.body?.name);
    const email = text(req.body?.email);
    const message = text(req.body?.message);
    const valid =
      name &&
      name.length <= NAME_MAX &&
      email.length <= EMAIL_MAX &&
      EMAIL_PATTERN.test(email) &&
      message &&
      message.length <= CONTACT_MESSAGE_MAX;
    if (!valid) return res.status(400).json({ error: 'Bạn kiểm tra lại tên, email và lời nhắn nhé' });

    if (isRateLimited(`contact:${clientIp(req)}`, RATE_LIMIT.contact)) {
      return res.status(429).json({ error: 'Bạn gửi hơi nhiều, thử lại sau một giờ nhé' });
    }

    await db.execute('INSERT INTO contact_messages (name, email, message) VALUES (?,?,?)', [name, email, message]);

    // đã lưu vào DB rồi: email báo lỗi thì không bắt người gửi gửi lại
    for (const to of env.adminEmails) {
      sendContact(to, { name, email }, message).catch((e) => console.error('[contact] mail failed', e.message));
    }
    res.status(201).json({ ok: true });
  } catch (e) {
    next(e);
  }
});

export default router;
