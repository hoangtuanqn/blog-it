import type { RowDataPacket } from 'mysql2';
import db from '~/db';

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
        `UPDATE orders SET status = 'paid', paid_at = NOW(), sepay_id = ?, expires_at = DATE_ADD(
           COALESCE((SELECT until FROM (SELECT MAX(expires_at) AS until FROM orders
             WHERE user_id = ? AND expires_at > NOW()) AS current), NOW()),
           INTERVAL ? MONTH)
         WHERE id = ?`,
        [payment?.sepayId ?? null, order.user_id, order.months, order.id],
      );
    }
    await conn.commit();
    return due;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}
