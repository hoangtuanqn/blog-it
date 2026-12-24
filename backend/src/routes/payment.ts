import { Router, type NextFunction, type Request, type Response } from 'express';
import type { ResultSetHeader, RowDataPacket } from 'mysql2';
import db from '~/db';
import { loadUser, requireUser } from '~/auth';
import { INTERVIEW, PAYMENT } from '~/config/constants';
import { env } from '~/config/env';
import { sendOrderCreated } from '~/mail';
import { findCoffeeCode, recordCoffee } from '~/services/coffee';
import { activateOrder, hasQuestions } from '~/services/orders';
import { findOrderCode, newOrderCode, paymentOpen, qrUrl, validBearer, validSignature } from '~/services/sepay';
import { vipUntil } from '~/services/vip';

const router = Router();

const handle =
  (work: (req: Request, res: Response) => Promise<unknown>) => (req: Request, res: Response, next: NextFunction) =>
    work(req, res).catch(next);

/** Trả false khi giao dịch không khớp đơn hay lời mời cà phê nào. */
async function settle(id: number, amount: number, content: unknown, code?: unknown) {
  const orderCode = findOrderCode(content) ?? findOrderCode(code);
  const coffeeCode = findCoffeeCode(content);
  if (orderCode) {
    if (await activateOrder(orderCode, { amount, sepayId: id })) return true;
    // cổng gửi lại giao dịch đã kích hoạt đơn thì phải trả đúng kết quả lần đầu
    const [[seen]] = await db.execute<RowDataPacket[]>('SELECT 1 FROM orders WHERE sepay_id = ?', [id]);
    // tiền đã vào mà không kích hoạt được (sai số tiền, đơn đã trả) thì cần người đối soát ở trang quản trị
    if (!seen) console.warn(`Giao dịch ${id}: không kích hoạt đơn ${orderCode} (${amount}đ)`);
    return Boolean(seen);
  }
  if (!coffeeCode) return false;
  await recordCoffee(coffeeCode, amount, id);
  return true;
}

router.post(
  '/sepay/webhook',
  handle(async (req, res) => {
    const signed =
      env.sepaySecret &&
      req.rawBody &&
      validSignature(
        env.sepaySecret,
        req.get('x-sepay-timestamp') ?? '',
        req.rawBody,
        req.get('x-sepay-signature') ?? '',
      );
    if (!signed) return res.status(401).json({ success: false });

    const { id, content, code, transferType, transferAmount } = req.body;
    const success = transferType === 'in' && (await settle(Number(id), Number(transferAmount), content, code));
    // SePay dùng success làm nhãn "đã xác thực thanh toán"; trả 200 nên giao dịch không khớp không bị gửi lại
    res.json({ success });
  }),
);

router.post(
  '/pay2s/webhook',
  handle(async (req, res) => {
    if (!validBearer(env.pay2sToken, req.get('authorization') ?? '')) return res.status(401).json({ success: false });

    for (const item of [req.body.transactions ?? []].flat()) {
      if (String(item.transferType).toUpperCase() !== 'IN') continue;
      // lưu mã âm để không đụng mã giao dịch SePay trong cùng cột sepay_id
      await settle(-Number(item.id), Number(item.transferAmount), item.content);
    }
    // success khác true thì Pay2S gửi lại mãi, kể cả giao dịch không liên quan đến web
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
    // admin vẫn mua được khi chưa có đề để chuyển khoản thử thật
    if (!paymentOpen() || (!req.user!.isAdmin && !(await hasQuestions()))) {
      return res.status(503).json({ error: 'Thanh toán chưa mở' });
    }

    const [[pending]] = await db.execute<RowDataPacket[]>(
      `SELECT code FROM orders WHERE user_id = ? AND plan = ? AND amount = ? AND status = 'pending'
       AND created_at > DATE_SUB(NOW(), INTERVAL ? MINUTE) ORDER BY id DESC LIMIT 1`,
      [req.user!.id, plan.id, plan.price, PAYMENT.payMinutes],
    );
    if (pending) return res.json({ code: pending.code });

    const code = newOrderCode();
    await db.execute<ResultSetHeader>(
      'INSERT INTO orders (user_id, plan, months, amount, code) VALUES (?, ?, ?, ?, ?)',
      [req.user!.id, plan.id, plan.months, plan.price, code],
    );
    // không chờ gửi mail: mail lỗi không được làm hỏng việc tạo đơn
    sendOrderCreated(req.user!, { code, months: plan.months, amount: plan.price }).catch((err) =>
      console.error(`Mail đơn ${code}:`, err.message),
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
      // tính giây còn lại ngay trong DB để không lệch múi giờ giữa DB, máy chủ và trình duyệt
      `SELECT code, plan, months, amount, status, expires_at AS expiresAt, paid_at AS paidAt,
         GREATEST(0, ? - TIMESTAMPDIFF(SECOND, created_at, NOW())) AS secondsLeft
       FROM orders WHERE code = ? AND user_id = ?`,
      [PAYMENT.payMinutes * 60, String(req.params.code), req.user!.id],
    );
    if (!order || !paymentOpen()) return res.status(404).json({ error: 'Không tìm thấy đơn hàng' });
    const { account, bank, holder } = env.pay;
    const qr = qrUrl(order.amount, order.code);
    const secondsLeft = Number(order.secondsLeft);
    res.json({ ...order, secondsLeft, payMinutes: PAYMENT.payMinutes, account, bank, holder, qr });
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
