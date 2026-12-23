import { Router } from 'express';
import { COFFEE } from '~/config/constants';
import { env } from '~/config/env';

const router = Router();

router.get('/', (req, res) => {
  const { bank, account, holder } = env.coffee;
  if (!bank || !account || !holder) return res.status(404).json({ error: 'Chưa cấu hình tài khoản nhận' });
  const image = `${COFFEE.qrUrl}/${encodeURIComponent(bank)}-${encodeURIComponent(account)}-${COFFEE.template}.png`;
  const query = new URLSearchParams({ addInfo: COFFEE.memo, accountName: holder });
  res.json({ bank, account, holder, memo: COFFEE.memo, qr: `${image}?${query}` });
});

export default router;
