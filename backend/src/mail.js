// Resend API (https://resend.com/docs/api-reference/emails/send-email). No key = log only, so local dev needs no account.
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const site = () => (process.env.SITE_URL || 'http://localhost:3000').replace(/\/$/, '');

async function send({ to, subject, html, unsubscribeUrl }) {
  const key = process.env.RESEND_API_KEY;
  if (!key) { console.log(`[mail] (no RESEND_API_KEY) to=${to} subject=${subject}`); return false; }
  const headers = unsubscribeUrl ? { 'List-Unsubscribe': `<${unsubscribeUrl}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' } : undefined;
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
    body: JSON.stringify({ from: `${process.env.MAIL_FROM_NAME || 'Tuấn IT'} <${process.env.MAIL_FROM}>`, to: [to], subject, html, headers }),
  });
  if (!r.ok) { const e = new Error(`Resend ${r.status}: ${(await r.text()).slice(0, 200)}`); e.status = r.status; throw e; }
  return true;
}

// ---- templates: plain and simple, inline styles only ----
const wrap = (body, foot) => `<div style="font:16px/1.6 -apple-system,Segoe UI,Roboto,sans-serif;color:#111;max-width:560px;margin:0 auto;padding:24px">${body}<hr style="border:0;border-top:1px solid #ddd;margin:28px 0 12px"><p style="font-size:12px;color:#666">${foot}</p></div>`;
const btn = (href, label) => `<p><a href="${esc(href)}" style="display:inline-block;background:#0f6e8a;color:#fff;text-decoration:none;padding:10px 20px;border-radius:999px;font-weight:600">${esc(label)}</a></p>`;

const confirmUrl = (token) => `${site()}/thong-bao?action=confirm&token=${token}`;
const unsubUrl = (token) => `${site()}/thong-bao?action=unsubscribe&token=${token}`;
const unsubApi = (token) => `${site()}/api/notify/unsubscribe?token=${token}`;

function renderConfirm(user, token) {
  return {
    subject: 'Xác nhận nhận email bài mới từ Tuấn IT',
    html: wrap(`<p>Chào ${esc(user.name)},</p><p>Bạn (hoặc ai đó dùng tài khoản của bạn) vừa bật nhận email khi có bài mới trên tuanitz.com. Bấm nút dưới để xác nhận.</p>${btn(confirmUrl(token), 'Xác nhận')}<p>Nếu không phải bạn, cứ bỏ qua email này, sẽ không có email nào được gửi.</p>`, 'Email này chỉ gửi một lần để xác nhận.'),
  };
}

function renderDigest(user, token, posts) {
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

const sendConfirm = (user, token) => send({ to: user.email, ...renderConfirm(user, token) });
const sendDigest = (user, token, posts) => send({ to: user.email, ...renderDigest(user, token, posts) });

module.exports = { sendConfirm, sendDigest, renderConfirm, renderDigest };
