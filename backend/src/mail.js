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

// ---- templates: table layout + inline styles, the only thing every mail client renders the same ----
const BRAND = '#0f6e8a';
const font = "-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

const layout = (preheader, body, foot) => `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"></head>
<body style="margin:0;padding:0;background:#f3f5f4">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f5f4"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:580px">
<tr><td style="padding:0 4px 16px;font:700 20px ${font};letter-spacing:-.3px;color:#14201c">tuanitz<span style="color:${BRAND}">.com</span></td></tr>
<tr><td style="background:#ffffff;border:1px solid #e1e6e3;border-radius:16px;padding:28px 28px 24px;font:16px/1.65 ${font};color:#1c2622">${body}</td></tr>
<tr><td style="padding:18px 8px 0;font:12px/1.6 ${font};color:#6b7772;text-align:center">${foot}</td></tr>
</table></td></tr></table></body></html>`;

const btn = (href, label) => `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:22px 0 4px"><tr><td style="background:${BRAND};border-radius:999px"><a href="${esc(href)}" style="display:inline-block;padding:12px 26px;font:600 15px ${font};color:#ffffff;text-decoration:none">${esc(label)}</a></td></tr></table>`;

const confirmUrl = (token) => `${site()}/thong-bao?action=confirm&token=${token}`;
const unsubUrl = (token) => `${site()}/thong-bao?action=unsubscribe&token=${token}`;
const unsubApi = (token) => `${site()}/api/notify/unsubscribe?token=${token}`;

function renderConfirm(user, token) {
  return {
    subject: 'Xác nhận nhận email bài mới từ Tuấn IT',
    html: layout('Bấm để xác nhận, chỉ mất một giây.',
      `<h1 style="margin:0 0 12px;font:700 22px/1.3 ${font};color:#14201c">Xác nhận nhận email bài mới</h1>
<p style="margin:0 0 8px">Chào ${esc(user.name)},</p>
<p style="margin:0">Bạn vừa bật nhận email khi blog có bài mới theo chủ đề bạn chọn. Mình gửi tối đa một email mỗi tuần. Bấm nút dưới để xác nhận đây đúng là bạn.</p>
${btn(confirmUrl(token), 'Xác nhận')}
<p style="margin:18px 0 0;font-size:14px;color:#6b7772">Nếu không phải bạn, cứ bỏ qua email này: sẽ không có email nào được gửi cho bạn.</p>`,
      'Email này chỉ gửi một lần để xác nhận.'),
  };
}

function postCard(p) {
  const url = `${site()}/${p.slug}`;
  const meta = [p.category, p.read_minutes ? `${p.read_minutes} phút đọc` : ''].filter(Boolean).map(esc).join(' · ');
  const img = p.thumbnail ? `<a href="${esc(url)}"><img src="${esc(site() + (p.thumbnail.startsWith('/') ? '' : '/') + p.thumbnail)}" alt="" width="522" style="display:block;width:100%;height:auto;border-radius:10px;border:1px solid #e1e6e3"></a>` : '';
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 26px"><tr><td>${img}
<p style="margin:${img ? '12px' : '0'} 0 4px;font:600 12px ${font};letter-spacing:.06em;text-transform:uppercase;color:${BRAND}">${meta}</p>
<a href="${esc(url)}" style="font:700 19px/1.35 ${font};color:#14201c;text-decoration:none">${esc(p.title)}</a>
<p style="margin:6px 0 0;font:15px/1.6 ${font};color:#4a5650">${esc((p.lede || p.meta_description || '').slice(0, 170))}</p>
<a href="${esc(url)}" style="display:inline-block;margin-top:8px;font:600 14px ${font};color:${BRAND};text-decoration:none">Đọc bài →</a></td></tr></table>`;
}

function renderDigest(user, token, posts) {
  const n = posts.length;
  return {
    subject: n === 1 ? `Bài mới: ${posts[0].title}` : `${n} bài mới trên Tuấn IT`,
    html: layout(n === 1 ? posts[0].title : `${n} bài mới theo chủ đề bạn chọn`,
      `<p style="margin:0 0 22px;color:#4a5650">Chào ${esc(user.name)}, ${n === 1 ? 'có một bài mới' : `có ${n} bài mới`} theo chủ đề bạn chọn:</p>${posts.map(postCard).join('')}`,
      `Bạn nhận email này vì đã bật thông báo trên tuanitz.com.<br><a href="${esc(unsubUrl(token))}" style="color:#6b7772">Hủy nhận</a> · <a href="${esc(site())}/tai-khoan" style="color:#6b7772">Đổi chủ đề</a>`),
    unsubscribeUrl: unsubApi(token),
  };
}

const sendConfirm = (user, token) => send({ to: user.email, ...renderConfirm(user, token) });
const sendDigest = (user, token, posts) => send({ to: user.email, ...renderDigest(user, token, posts) });

module.exports = { sendConfirm, sendDigest, renderConfirm, renderDigest };
