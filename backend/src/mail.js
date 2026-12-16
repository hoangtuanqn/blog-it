// Brevo transactional API (https://developers.brevo.com/reference/sendtransacemail). No key = log only, so local dev needs no account.
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const site = () => (process.env.SITE_URL || 'http://localhost:3000').replace(/\/$/, '');

async function send({ to, subject, html, unsubscribeUrl }) {
  const key = process.env.BREVO_API_KEY;
  if (!key) { console.log(`[mail] (no BREVO_API_KEY) to=${to} subject=${subject}`); return false; }
  const headers = unsubscribeUrl ? { 'List-Unsubscribe': `<${unsubscribeUrl}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' } : undefined;
  const r = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': key, 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({ sender: { email: process.env.MAIL_FROM, name: process.env.MAIL_FROM_NAME || 'Tuấn IT' }, to: [{ email: to }], subject, htmlContent: html, headers }),
  });
  if (!r.ok) { const e = new Error(`Brevo ${r.status}: ${(await r.text()).slice(0, 200)}`); e.status = r.status; throw e; }
  return true;
}

const wrap = (body, foot) => `<div style="font:16px/1.6 -apple-system,Segoe UI,Roboto,sans-serif;color:#111;max-width:560px;margin:0 auto;padding:24px">${body}<hr style="border:0;border-top:1px solid #ddd;margin:28px 0 12px"><p style="font-size:12px;color:#666">${foot}</p></div>`;
const btn = (href, label) => `<p><a href="${esc(href)}" style="display:inline-block;background:#0f6e8a;color:#fff;text-decoration:none;padding:10px 20px;border-radius:999px;font-weight:600">${esc(label)}</a></p>`;

const confirmUrl = (token) => `${site()}/thong-bao?action=confirm&token=${token}`;
const unsubUrl = (token) => `${site()}/thong-bao?action=unsubscribe&token=${token}`;
const unsubApi = (token) => `${site()}/api/notify/unsubscribe?token=${token}`;

function sendConfirm(user, token) {
  return send({
    to: user.email,
    subject: 'Xác nhận nhận email bài mới từ Tuấn IT',
    html: wrap(`<p>Chào ${esc(user.name)},</p><p>Bạn (hoặc ai đó dùng tài khoản của bạn) vừa bật nhận email khi có bài mới trên tuanitz.com. Bấm nút dưới để xác nhận.</p>${btn(confirmUrl(token), 'Xác nhận')}<p>Nếu không phải bạn, cứ bỏ qua email này, sẽ không có email nào được gửi.</p>`, 'Email này chỉ gửi một lần để xác nhận.'),
  });
}

function sendDigest(user, token, posts) {
  const items = posts.map((p) => `<p style="margin:0 0 18px"><a href="${esc(site())}/${esc(p.slug)}" style="font-size:18px;font-weight:700;color:#0f6e8a;text-decoration:none">${esc(p.title)}</a><br><span style="color:#444">${esc((p.lede || p.meta_description || '').slice(0, 160))}</span></p>`).join('');
  return send({
    to: user.email,
    subject: posts.length === 1 ? `Bài mới: ${posts[0].title}` : `${posts.length} bài mới trên Tuấn IT`,
    html: wrap(`<p>Chào ${esc(user.name)}, đây là bài mới theo chủ đề bạn chọn:</p>${items}`, `Bạn nhận email này vì đã bật thông báo trên tuanitz.com. <a href="${esc(unsubUrl(token))}">Hủy nhận</a> hoặc đổi chủ đề tại trang Tài khoản.`),
    unsubscribeUrl: unsubApi(token),
  });
}

module.exports = { sendConfirm, sendDigest };
