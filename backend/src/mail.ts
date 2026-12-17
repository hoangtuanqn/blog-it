// Resend API (https://resend.com/docs/api-reference/emails/send-email). No key = log only, so local dev needs no account.
interface MailUser { email: string; name: string }
interface DigestPost { slug: string; title: string; lede?: string; meta_description?: string; thumbnail?: string }
interface Mail { to: string; subject: string; html: string; unsubscribeUrl?: string }

const esc = (s: unknown) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' } as Record<string, string>)[c]);
const site = () => (process.env.SITE_URL || 'http://localhost:3000').replace(/\/$/, '');

async function send({ to, subject, html, unsubscribeUrl }: Mail) {
  const key = process.env.RESEND_API_KEY;
  if (!key) { console.log(`[mail] (no RESEND_API_KEY) to=${to} subject=${subject}`); return false; }
  const headers = unsubscribeUrl ? { 'List-Unsubscribe': `<${unsubscribeUrl}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' } : undefined;
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
    body: JSON.stringify({ from: `${process.env.MAIL_FROM_NAME || 'Tuấn IT'} <${process.env.MAIL_FROM}>`, to: [to], subject, html, headers }),
  });
  if (!r.ok) { const e = Object.assign(new Error(`Resend ${r.status}: ${(await r.text()).slice(0, 200)}`), { status: r.status }); throw e; }
  return true;
}

// ---- templates: plain and simple, inline styles only ----
const wrap = (body: string, foot: string) => `<div style="font:16px/1.6 -apple-system,Segoe UI,Roboto,sans-serif;color:#111;max-width:560px;margin:0 auto;padding:24px">${body}<hr style="border:0;border-top:1px solid #ddd;margin:28px 0 12px"><p style="font-size:12px;color:#666">${foot}</p></div>`;
const btn = (href: string, label: string) => `<p><a href="${esc(href)}" style="display:inline-block;background:#0f6e8a;color:#fff;text-decoration:none;padding:10px 20px;border-radius:999px;font-weight:600">${esc(label)}</a></p>`;

const unsubUrl = (token: string) => `${site()}/thong-bao?action=unsubscribe&token=${token}`;
const unsubApi = (token: string) => `${site()}/api/notify/unsubscribe?token=${token}`;

export function renderDigest(user: MailUser, token: string, posts: DigestPost[]) {
  const items = posts.map((p) => {
    const url = `${site()}/${p.slug}`;
    const img = p.thumbnail ? `<a href="${esc(url)}"><img src="${esc(site() + (p.thumbnail.startsWith('/') ? '' : '/') + p.thumbnail)}" alt="${esc(p.title)}" width="512" style="display:block;width:100%;height:auto;border-radius:8px;margin:0 0 16px"></a>` : '';
    return `<div style="margin:0 0 40px">${img}<a href="${esc(url)}" style="font-size:18px;font-weight:700;color:#0f6e8a;text-decoration:none">${esc(p.title)}</a><p style="margin:8px 0 0;color:#444">${esc((p.lede || p.meta_description || '').slice(0, 160))}</p></div>`;
  }).join('');
  return {
    subject: posts.length === 1 ? `Bài mới: ${posts[0].title}` : `${posts.length} bài mới trên Tuấn IT`,
    html: wrap(`<p style="margin:0 0 28px">Chào ${esc(user.name)}, đây là bài mới theo chủ đề bạn chọn:</p>${items}`, `Bạn nhận email này vì đã bật thông báo trên tuanitz.com. <a href="${esc(unsubUrl(token))}">Hủy nhận</a> hoặc đổi chủ đề tại trang Tài khoản.`),
    unsubscribeUrl: unsubApi(token),
  };
}

const link = (path: string, token: string) => `${site()}${path}?token=${token}`;
export const sendVerify = (user: MailUser, token: string) => send({ to: user.email, subject: 'Xác minh email tài khoản Tuấn IT', html: wrap(`<p>Chào ${esc(user.name)}, bấm nút dưới để xác minh email của bạn (liên kết dùng được trong 24 giờ).</p>${btn(link('/xac-minh', token), 'Xác minh email')}`, 'Nếu bạn không tạo tài khoản trên tuanitz.com, cứ bỏ qua email này.') });
export const sendReset = (user: MailUser, token: string) => send({ to: user.email, subject: 'Đặt lại mật khẩu Tuấn IT', html: wrap(`<p>Chào ${esc(user.name)}, bấm nút dưới để đặt mật khẩu mới (liên kết dùng được trong 1 giờ).</p>${btn(link('/dat-lai-mat-khau', token), 'Đặt lại mật khẩu')}`, 'Nếu bạn không yêu cầu, cứ bỏ qua email này, mật khẩu cũ vẫn dùng được.') });

export const sendDigest = (user: MailUser, token: string, posts: DigestPost[]) => send({ to: user.email, ...renderDigest(user, token, posts) });
