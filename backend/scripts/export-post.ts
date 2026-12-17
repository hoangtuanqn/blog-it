// Xuất một bài + tag ra JSON. Chạy trong backend/: npx tsx scripts/export-post.ts <slug> <out.json>
import fs from 'node:fs';
import type { RowDataPacket } from 'mysql2';
import pool from '../src/db';

(async () => {
  const [slug, out] = process.argv.slice(2);
  const [rows] = await pool.query<RowDataPacket[]>('SELECT * FROM posts WHERE slug=?', [slug]);
  const p = rows[0];
  if (!p) throw new Error(`Không có bài ${slug}`);
  const [t] = await pool.query<RowDataPacket[]>('SELECT tag FROM post_tags WHERE post_id=?', [p.id]);
  p.related = typeof p.related === 'string' ? p.related : JSON.stringify(p.related);
  fs.writeFileSync(out, JSON.stringify({ p, tags: t.map((x) => x.tag) }));
  await pool.end();
})().catch((e) => { console.error(e.message); process.exit(1); });
