// Public token endpoints for the emails (no login needed). The token lives in the email link.
const router = require('express').Router();
const db = require('../db');

const tokenOf = (req) => { const t = String(req.query.token || req.body?.token || ''); return /^[a-f0-9]{32}$/.test(t) ? t : null; };

router.post('/confirm', async (req, res, next) => {
  try {
    const t = tokenOf(req);
    if (!t) return res.status(400).json({ error: 'Liên kết không hợp lệ' });
    const [[s]] = await db.query('SELECT user_id FROM notify_subs WHERE token = ?', [t]);
    if (!s) return res.status(404).json({ error: 'Liên kết đã hết hạn hoặc bạn đã hủy' });
    await db.execute('UPDATE notify_subs SET confirmed_at = NOW(), last_digest_at = NOW() WHERE token = ? AND confirmed_at IS NULL', [t]);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// also the RFC 8058 one-click target (mail clients POST here with the token in the query string)
router.post('/unsubscribe', async (req, res, next) => {
  try {
    const t = tokenOf(req);
    if (!t) return res.status(400).json({ error: 'Liên kết không hợp lệ' });
    const [[s]] = await db.query('SELECT user_id FROM notify_subs WHERE token = ?', [t]);
    if (s) {
      await db.execute('DELETE FROM notify_topics WHERE user_id = ?', [s.user_id]);
      await db.execute('DELETE FROM notify_subs WHERE user_id = ?', [s.user_id]);
    }
    res.json({ ok: true }); // same answer whether or not it existed: already unsubscribed is fine
  } catch (e) { next(e); }
});

module.exports = router;
