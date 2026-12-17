// Chạy trên VPS trong ~/blog-it/backend: node dist/scripts/import-post.js post.json (upsert một bài + tag)
import fs from 'node:fs';
import type { RowDataPacket } from 'mysql2';
import pool from '../src/db';

(async () => {
  const { p, tags } = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')) as { p: Record<string, string | number>; tags: string[] };
  await pool.execute(
    `INSERT INTO posts (id,slug,title,meta_description,lede,category,read_minutes,thumbnail,status,author,content_md,created_at,updated_at,related) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON DUPLICATE KEY UPDATE title=VALUES(title),meta_description=VALUES(meta_description),lede=VALUES(lede),thumbnail=VALUES(thumbnail),content_md=VALUES(content_md),updated_at=VALUES(updated_at)`,
    [p.id, p.slug, p.title, p.meta_description, p.lede, p.category, p.read_minutes, p.thumbnail, p.status, p.author, p.content_md, p.created_at, p.updated_at, p.related],
  );
  const [rows] = await pool.query<RowDataPacket[]>('SELECT id FROM posts WHERE slug=?', [p.slug]);
  const r = rows[0];
  await pool.execute('DELETE FROM post_tags WHERE post_id=?', [r.id]);
  for (const t of tags) {
    await pool.execute('INSERT IGNORE INTO tags (name) VALUES (?)', [t]);
    await pool.execute('INSERT IGNORE INTO post_tags (post_id,tag) VALUES (?,?)', [r.id, t]);
  }
  const [all] = await pool.query<RowDataPacket[]>('SELECT slug,status FROM posts');
  console.log(all);
  await pool.end();
})().catch((e) => { console.error(e.message); process.exit(1); });
