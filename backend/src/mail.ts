import { env } from '~/config/env';
import { MAIL, PAYMENT } from '~/config/constants';

interface MailUser {
  email: string;
  name: string;
}

interface DigestPost {
  slug: string;
  title: string;
  lede?: string;
  meta_description?: string;
  thumbnail?: string;
}

interface Mail {
  to: string;
  subject: string;
  html: string;
  unsubscribeUrl?: string;
}

const HTML_ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };

const esc = (value: unknown) => String(value).replace(/[&<>"]/g, (char) => HTML_ESCAPES[char]);

const site = () => env.siteUrlOrDefault.replace(/\/$/, '');

async function send({ to, subject, html, unsubscribeUrl }: Mail) {
  const key = env.mail.resendApiKey;
  if (!key) {
    console.log(`[mail] (no RESEND_API_KEY) to=${to} subject=${subject}`);
    return false;
  }

  const headers = unsubscribeUrl
    ? { 'List-Unsubscribe': `<${unsubscribeUrl}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' }
    : undefined;

  const response = await fetch(MAIL.apiUrl, {
    method: 'POST',
    headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      from: `${env.mail.fromName} <${env.mail.from}>`,
      to: [to],
      subject,
      html,
      headers,
    }),
  });

  if (!response.ok) {
    const body = (await response.text()).slice(0, MAIL.errorBodyLength);
    throw Object.assign(new Error(`Resend ${response.status}: ${body}`), { status: response.status });
  }
  return true;
}

const wrap = (body: string, foot: string) =>
  `<div style="font:16px/1.6 -apple-system,Segoe UI,Roboto,sans-serif;color:#111;max-width:560px;margin:0 auto;padding:24px">` +
  `${body}<hr style="border:0;border-top:1px solid #ddd;margin:28px 0 12px">` +
  `<p style="font-size:12px;color:#666">${foot}</p></div>`;

const button = (href: string, label: string) =>
  `<p><a href="${esc(href)}" style="display:inline-block;background:#0f6e8a;color:#fff;text-decoration:none;` +
  `padding:10px 20px;border-radius:999px;font-weight:600">${esc(label)}</a></p>`;

const unsubscribePageUrl = (token: string) => `${site()}/thong-bao?action=unsubscribe&token=${token}`;

const unsubscribeApiUrl = (token: string) => `${site()}/api/notify/unsubscribe?token=${token}`;

const tokenLink = (path: string, token: string) => `${site()}${path}?token=${token}`;

function thumbnailUrl(thumbnail: string) {
  return site() + (thumbnail.startsWith('/') ? '' : '/') + thumbnail;
}

function renderDigestItem(post: DigestPost) {
  const url = `${site()}/${post.slug}`;
  const image = post.thumbnail
    ? `<a href="${esc(url)}"><img src="${esc(thumbnailUrl(post.thumbnail))}" alt="${esc(post.title)}" width="512" ` +
      `style="display:block;width:100%;height:auto;border-radius:8px;margin:0 0 16px"></a>`
    : '';
  const excerpt = (post.lede || post.meta_description || '').slice(0, MAIL.excerptLength);

  return (
    `<div style="margin:0 0 40px">${image}` +
    `<a href="${esc(url)}" style="font-size:18px;font-weight:700;color:#0f6e8a;text-decoration:none">${esc(post.title)}</a>` +
    `<p style="margin:8px 0 0;color:#444">${esc(excerpt)}</p></div>`
  );
}

export function renderDigest(user: MailUser, token: string, posts: DigestPost[]) {
  const items = posts.map(renderDigestItem).join('');
  const subject = posts.length === 1 ? `Bài mới: ${posts[0].title}` : `${posts.length} bài mới trên Tuấn IT`;
  const intro = `<p style="margin:0 0 28px">Chào ${esc(user.name)}, đây là bài mới theo chủ đề bạn chọn:</p>`;
  const foot =
    `Bạn nhận email này vì đã bật thông báo trên tuanitz.com. ` +
    `<a href="${esc(unsubscribePageUrl(token))}">Hủy nhận</a> hoặc đổi chủ đề tại trang Tài khoản.`;

  return {
    subject,
    html: wrap(intro + items, foot),
    unsubscribeUrl: unsubscribeApiUrl(token),
  };
}

export function sendVerify(user: MailUser, token: string) {
  const body =
    `<p>Chào ${esc(user.name)}, bấm nút dưới để xác minh email của bạn (liên kết dùng được trong ${MAIL.verifyTtlLabel}).</p>` +
    button(tokenLink('/xac-minh', token), 'Xác minh email');

  return send({
    to: user.email,
    subject: 'Xác minh email tài khoản Tuấn IT',
    html: wrap(body, 'Nếu bạn không tạo tài khoản trên tuanitz.com, cứ bỏ qua email này.'),
  });
}

export function sendReset(user: MailUser, token: string) {
  const body =
    `<p>Chào ${esc(user.name)}, bấm nút dưới để đặt mật khẩu mới (liên kết dùng được trong ${MAIL.resetTtlLabel}).</p>` +
    button(tokenLink('/dat-lai-mat-khau', token), 'Đặt lại mật khẩu');

  return send({
    to: user.email,
    subject: 'Đặt lại mật khẩu Tuấn IT',
    html: wrap(body, 'Nếu bạn không yêu cầu, cứ bỏ qua email này, mật khẩu cũ vẫn dùng được.'),
  });
}

export function sendDigest(user: MailUser, token: string, posts: DigestPost[]) {
  return send({ to: user.email, ...renderDigest(user, token, posts) });
}

interface OrderMail {
  code: string;
  months: number;
  amount: number;
}

export interface VipReceipt extends OrderMail {
  expiresAt: string | Date;
}

const money = (value: number) => `${value.toLocaleString('vi-VN')}đ`;

const vnTime = (value: number | string | Date, options: Intl.DateTimeFormatOptions) =>
  new Date(value).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', ...options });

const table = (rows: [string, string][]) =>
  `<table style="border-collapse:collapse;margin:16px 0">` +
  rows
    .map(
      ([label, value]) =>
        `<tr><td style="padding:6px 20px 6px 0;color:#666">${esc(label)}</td>` +
        `<td style="padding:6px 0;font-weight:600">${esc(value)}</td></tr>`,
    )
    .join('') +
  `</table>`;

export function sendOrderCreated(user: MailUser, order: OrderMail) {
  const deadline = vnTime(Date.now() + PAYMENT.payMinutes * 60_000, { timeStyle: 'short', dateStyle: 'short' });
  const body =
    `<p>Chào ${esc(user.name)}, đơn VIP ${order.months} tháng của bạn đang chờ chuyển khoản.</p>` +
    table([
      ['Ngân hàng', env.sepay.bank],
      ['Số tài khoản', env.sepay.account],
      ['Chủ tài khoản', env.sepay.holder],
      ['Số tiền', money(order.amount)],
      ['Nội dung', order.code],
      ['Chuyển trước', deadline],
    ]) +
    button(`${site()}/phong-van/thanh-toan/${order.code}`, 'Mở mã QR');

  return send({
    to: user.email,
    subject: `Đơn ${order.code}: chờ chuyển ${money(order.amount)}`,
    html: wrap(body, 'Đã chuyển rồi thì bạn không cần làm gì thêm. Nếu bạn không tạo đơn này, cứ bỏ qua email.'),
  });
}

export function sendVipActivated(user: MailUser, receipt: VipReceipt) {
  const body =
    `<p>Chào ${esc(user.name)}, gói VIP của bạn đã được bật.</p>` +
    table([
      ['Mã đơn', receipt.code],
      ['Gói', `${receipt.months} tháng`],
      ['Số tiền', money(receipt.amount)],
      ['Dùng đến', vnTime(receipt.expiresAt, { dateStyle: 'short' })],
    ]) +
    button(`${site()}/phong-van`, 'Vào luyện ngay');

  return send({
    to: user.email,
    subject: `VIP đã được bật (đơn ${receipt.code})`,
    html: wrap(body, 'Chúc bạn phỏng vấn thuận lợi. Cần hỗ trợ thì nhắn mình ở trang Về mình.'),
  });
}

export function sendContact(to: string, from: MailUser, message: string) {
  const body =
    `<p><strong>${esc(from.name)}</strong> (<a href="mailto:${esc(from.email)}">${esc(from.email)}</a>) vừa nhắn:</p>` +
    `<p style="white-space:pre-wrap">${esc(message)}</p>`;

  return send({
    to,
    subject: `Lời nhắn mới từ ${from.name}`,
    html: wrap(body, 'Xem tất cả lời nhắn trong trang quản trị.'),
  });
}

export function sendCoffee(to: string, coffee: { name: string; message: string; amount: number }) {
  const from = coffee.name || 'Một bạn đọc';
  const body =
    `<p><strong>${esc(from)}</strong> vừa mời bạn ${coffee.amount.toLocaleString('vi-VN')}đ.</p>` +
    (coffee.message ? `<p style="white-space:pre-wrap">${esc(coffee.message)}</p>` : '');

  return send({
    to,
    subject: `${from.replace(/\s+/g, ' ')} mời bạn ly cà phê`,
    html: wrap(body, 'Thư gửi tự động khi SePay báo tiền vào.'),
  });
}
