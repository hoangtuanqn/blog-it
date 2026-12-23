import type { ResultSetHeader, RowDataPacket } from 'mysql2';
import db from '~/db';
import { COFFEE } from '~/config/constants';
import { env } from '~/config/env';
import { sendCoffee } from '~/mail';

const CODE = `${COFFEE.codePrefix}\\d{${COFFEE.codeDigits}}`;

export const isCoffeeCode = (value: string) => new RegExp(`^${CODE}$`).test(value);

/** Ngân hàng hay chèn thêm chữ vào nội dung chuyển khoản, nên tìm mã ở bất kỳ vị trí nào. */
export const findCoffeeCode = (content: unknown) =>
  new RegExp(CODE, 'i').exec(String(content ?? ''))?.[0].toUpperCase() ?? null;

/** SePay có thể gửi lại cùng một giao dịch: chỉ lần đầu mới ghi và gửi mail. */
export async function recordCoffee(code: string, amount: number, sepayId: number) {
  const [inserted] = await db.execute<ResultSetHeader>(
    'INSERT IGNORE INTO coffees (code, amount, sepay_id, paid_at) VALUES (?, ?, ?, NOW())',
    [code, amount, sepayId],
  );
  if (!inserted.affectedRows) {
    const [updated] = await db.execute<ResultSetHeader>(
      'UPDATE coffees SET amount = ?, sepay_id = ?, paid_at = NOW() WHERE code = ? AND paid_at IS NULL',
      [amount, sepayId, code],
    );
    if (!updated.affectedRows) return;
  }
  const [[row]] = await db.execute<RowDataPacket[]>('SELECT name, message FROM coffees WHERE code = ?', [code]);
  for (const to of env.adminEmails) {
    sendCoffee(to, { name: row.name, message: row.message, amount }).catch((e) =>
      console.error('[coffee] mail failed', e.message),
    );
  }
}
