import type { RowDataPacket } from 'mysql2';
import db from '~/db';
import { sendVipActivated, type VipReceipt } from '~/mail';
import { INTERVIEW } from '~/config/constants';

/** Chưa có câu hỏi nào thì không bán: người mua sẽ trả tiền mà không nhận được gì. */
export async function hasQuestions() {
  const [[row]] = await db.query<RowDataPacket[]>(
    "SELECT 1 FROM interview_questions WHERE status = 'published' LIMIT 1",
  );
  return Boolean(row);
}

/**
 * Đánh dấu đã trả và cộng hạn. Đơn không còn chờ hay trả thiếu thì không đổi gì và trả về false. `payment` là null khi
 * quản trị viên đã tự đối soát tiền.
 */
export async function activateOrder(code: string, payment: { amount: number; sepayId: number } | null) {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const [[order]] = await conn.execute<RowDataPacket[]>(
      'SELECT id, user_id, months, amount, status FROM orders WHERE code = ? FOR UPDATE',
      [code],
    );
    const due = order?.status === 'pending' && (!payment || payment.amount >= order.amount);
    if (due) {
      // khóa người mua để hai đơn trả cùng lúc vẫn cộng dồn đủ số tháng
      await conn.execute('SELECT id FROM users WHERE id = ? FOR UPDATE', [order.user_id]);
      await conn.execute(
        // mua trong đợt miễn phí: VIP bật ngay, số tháng tính từ khi đợt đó kết thúc
        `UPDATE orders SET status = 'paid', paid_at = NOW(), sepay_id = ?, expires_at = DATE_ADD(
           GREATEST(COALESCE((SELECT until FROM (SELECT MAX(expires_at) AS until FROM orders
             WHERE user_id = ? AND expires_at > NOW()) AS current), NOW()), FROM_UNIXTIME(?)),
           INTERVAL ? MONTH)
         WHERE id = ?`,
        [payment?.sepayId ?? null, order.user_id, INTERVIEW.freeMockUntil.getTime() / 1000, order.months, order.id],
      );
    }
    await conn.commit();
    // chạy nền: webhook phải trả lời SePay sớm và mail lỗi không được lật lại kết quả đã ghi
    if (due) mailReceipt(order.id).catch((err) => console.error(`Mail biên nhận ${code}:`, err.message));
    return due;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

async function mailReceipt(orderId: number) {
  const [[row]] = await db.execute<RowDataPacket[]>(
    `SELECT u.email, u.name, o.code, o.months, o.amount, o.expires_at AS expiresAt
     FROM orders o JOIN users u ON u.id = o.user_id WHERE o.id = ?`,
    [orderId],
  );
  if (row) await sendVipActivated({ email: row.email, name: row.name }, row as VipReceipt);
}
