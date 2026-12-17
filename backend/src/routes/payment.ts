import { Router, type NextFunction, type Request, type Response } from 'express';
import type { ResultSetHeader, RowDataPacket } from 'mysql2';
import db from '~/db';
import { loadUser, requireUser } from '~/auth';
import { INTERVIEW, PAYMENT } from '~/config/constants';
import { env } from '~/config/env';
import { findOrderCode, newOrderCode, paymentOpen, qrUrl, validSignature } from '~/services/sepay';
import { vipUntil } from '~/services/vip';

const router = Router();

const handle =
  (work: (req: Request, res: Response) => Promise<unknown>) => (req: Request, res: Response, next: NextFunction) =>
    work(req, res).catch(next);

/** Đánh dấu đã trả và cộng hạn. Gọi lặp hay gửi thiếu tiền đều không đổi gì. */
async function activate(code: string, amount: number, sepayId: number) {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const [[order]] = await conn.execute<RowDataPacket[]>(
      'SELECT id, user_id, months, amount, status FROM orders WHERE code = ? FOR UPDATE',
      [code],
    );
    if (order?.status === 'pending' && amount >= order.amount) {
      // khóa người mua để hai đơn trả cùng lúc vẫn cộng dồn đủ số tháng
      await conn.execute('SELECT id FROM users WHERE id = ? FOR UPDATE', [order.user_id]);
      await conn.execute(
        `UPDATE orders SET status = 'paid', paid_at = NOW(), sepay_id = ?, expires_at = DATE_ADD(
           COALESCE((SELECT until FROM (SELECT MAX(expires_at) AS until FROM orders
             WHERE user_id = ? AND expires_at > NOW()) AS current), NOW()),
           INTERVAL ? MONTH)
         WHERE id = ?`,
        [sepayId, order.user_id, order.months, order.id],
      );
    } else {
      // tiền đã vào mà không kích hoạt được thì cần người đối soát
      console.warn(`SePay ${sepayId}: không kích hoạt đơn ${code} (${order?.status ?? 'không có'}, ${amount}đ)`);
    }
    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

router.post(
  '/sepay/webhook',
  handle(async (req, res) => {
    const signed =
      env.sepay.secret &&
      req.rawBody &&
      validSignature(
        env.sepay.secret,
        req.get('x-sepay-timestamp') ?? '',
        req.rawBody,
        req.get('x-sepay-signature') ?? '',
      );
    if (!signed) return res.status(401).json({ success: false });

    const { id, content, code, transferType, transferAmount } = req.body;
    const orderCode = findOrderCode(content) ?? findOrderCode(code);
    if (transferType === 'in' && orderCode) await activate(orderCode, Number(transferAmount), Number(id));
    res.json({ success: true });
  }),
);

router.post(
  '/orders',
  loadUser,
  requireUser,
  handle(async (req, res) => {
    const plan = INTERVIEW.plans.find((item) => item.id === req.body.plan);
    if (!plan) return res.status(400).json({ error: 'Gói không hợp lệ' });
    if (!paymentOpen()) return res.status(503).json({ error: 'Thanh toán chưa mở' });

    const [[pending]] = await db.execute<RowDataPacket[]>(
      `SELECT code FROM orders WHERE user_id = ? AND plan = ? AND amount = ? AND status = 'pending'
       AND created_at > DATE_SUB(NOW(), INTERVAL ? HOUR) ORDER BY id DESC LIMIT 1`,
      [req.user!.id, plan.id, plan.price, PAYMENT.reuseHours],
    );
    if (pending) return res.json({ code: pending.code });

    const code = newOrderCode();
    await db.execute<ResultSetHeader>(
      'INSERT INTO orders (user_id, plan, months, amount, code) VALUES (?, ?, ?, ?, ?)',
      [req.user!.id, plan.id, plan.months, plan.price, code],
    );
    res.status(201).json({ code });
  }),
);

router.get(
  '/orders/:code',
  loadUser,
  requireUser,
  handle(async (req, res) => {
    const [[order]] = await db.execute<RowDataPacket[]>(
      `SELECT code, months, amount, status, expires_at AS expiresAt FROM orders WHERE code = ? AND user_id = ?`,
      [String(req.params.code), req.user!.id],
    );
    if (!order || !paymentOpen()) return res.status(404).json({ error: 'Không tìm thấy đơn hàng' });
    const { account, bank, holder } = env.sepay;
    res.json({ ...order, account, bank, holder, qr: qrUrl(order.amount, order.code) });
  }),
);

router.get(
  '/vip',
  loadUser,
  requireUser,
  handle(async (req, res) => {
    res.json({ until: await vipUntil(req.user!.id) });
  }),
);

export default router;
