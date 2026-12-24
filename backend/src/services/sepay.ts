import crypto from 'crypto';
import { PAYMENT } from '~/config/constants';
import { env } from '~/config/env';

export const paymentOpen = () => Object.values(env.pay).every(Boolean) && Boolean(env.pay2sToken || env.sepaySecret);

export function validBearer(token: string, header: string) {
  const expected = Buffer.from(`Bearer ${token}`);
  const given = Buffer.from(header);
  return Boolean(token) && given.length === expected.length && crypto.timingSafeEqual(given, expected);
}

export const newOrderCode = () =>
  PAYMENT.codePrefix + String(crypto.randomInt(10 ** PAYMENT.codeDigits)).padStart(PAYMENT.codeDigits, '0');

/** Ngân hàng hay chèn thêm chữ vào nội dung chuyển khoản, nên tìm mã ở bất kỳ vị trí nào. */
export function findOrderCode(content: unknown) {
  const pattern = new RegExp(`${PAYMENT.codePrefix}\\d{${PAYMENT.codeDigits}}`, 'i');
  return pattern.exec(String(content ?? ''))?.[0].toUpperCase() ?? null;
}

// Không chặn timestamp cũ: SePay gửi lại khi lỗi, và một đơn chỉ được kích hoạt một lần nên gửi lại vô hại
export function validSignature(secret: string, timestamp: string, rawBody: Buffer, signature: string) {
  const expected = Buffer.from(
    `sha256=${crypto.createHmac('sha256', secret).update(`${timestamp}.`).update(rawBody).digest('hex')}`,
  );
  const given = Buffer.from(signature);
  return given.length === expected.length && crypto.timingSafeEqual(given, expected);
}

export function qrUrl(amount: number, code: string) {
  const { account, bank, holder } = env.pay;
  const image = `${PAYMENT.qrUrl}/${encodeURIComponent(bank)}-${encodeURIComponent(account)}-${PAYMENT.qrTemplate}.png`;
  return `${image}?${new URLSearchParams({ amount: String(amount), addInfo: code, accountName: holder })}`;
}
