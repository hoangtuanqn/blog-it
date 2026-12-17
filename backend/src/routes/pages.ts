import { Router } from 'express';
import type { RowDataPacket } from 'mysql2';
import db from '~/db';

const router = Router();

router.get('/:slug', async (req, res, next) => {
  try {
    const [[page]] = await db.execute<RowDataPacket[]>(
      `SELECT slug, title, meta_description, content_md, updated_at
       FROM pages WHERE slug = ? AND status = 'published'`,
      [req.params.slug as string],
    );
    if (!page) return res.status(404).json({ error: 'Không tìm thấy trang' });
    res.json(page);
  } catch (e) {
    next(e);
  }
});

export default router;
