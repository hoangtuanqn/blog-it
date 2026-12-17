// Dời ảnh bài từ "assets/<file>" sang "media/<slug>/<file>" trong DB (thumbnail + content_md).
// Chạy lại được (idempotent). Cách dùng: npx tsx scripts/move-media.ts
import 'dotenv/config';
import type { RowDataPacket } from 'mysql2';
import pool from '../src/db';

// slug -> tiền tố tên file cũ (chỉ bài có tiền tố khác slug mới cần khai báo)
const PREFIX: Record<string, string> = { 'replay-attack-la-gi': 'replay-reflection-' };

(async () => {
  const [posts] = await pool.query<RowDataPacket[]>('SELECT id, slug, thumbnail, content_md FROM posts');
  for (const p of posts) {
    const pre = PREFIX[p.slug] ?? p.slug.replace(/-la-gi$/, '-');
    const re = new RegExp(`(/?)assets/(${pre.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[^\\s)"']+)`, 'g');
    const to = (_: string, s: string, f: string) => `${s}media/${p.slug}/${f}`;
    const thumbnail = p.thumbnail.replace(re, to);
    const content = p.content_md.replace(re, to);
    if (thumbnail !== p.thumbnail || content !== p.content_md) {
      await pool.execute('UPDATE posts SET thumbnail=?, content_md=? WHERE id=?', [thumbnail, content, p.id]);
      console.log('updated', p.slug, thumbnail);
    }
  }
  await pool.end();
})();
