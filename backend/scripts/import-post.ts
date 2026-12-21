import fs from 'node:fs';
import type { RowDataPacket } from 'mysql2';
import pool from '~/db';

interface ExportedPost {
  p: Record<string, string | number>;
  tags: string[];
}

const UPSERT_POST = `
  INSERT INTO posts
    (id,slug,title,meta_description,lede,category,read_minutes,thumbnail,status,author,content_md,created_at,updated_at,related)
  VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)
  ON DUPLICATE KEY UPDATE
    title=VALUES(title), meta_description=VALUES(meta_description), lede=VALUES(lede), category=VALUES(category),
    thumbnail=VALUES(thumbnail), author=VALUES(author), content_md=VALUES(content_md), updated_at=VALUES(updated_at)`;

async function main() {
  const { p, tags } = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')) as ExportedPost;

  await pool.execute(UPSERT_POST, [
    p.id,
    p.slug,
    p.title,
    p.meta_description,
    p.lede,
    p.category,
    p.read_minutes,
    p.thumbnail,
    p.status,
    p.author,
    p.content_md,
    p.created_at,
    p.updated_at,
    p.related,
  ]);

  const [rows] = await pool.query<RowDataPacket[]>('SELECT id FROM posts WHERE slug=?', [p.slug]);
  const postId = rows[0].id;

  await pool.execute('DELETE FROM post_tags WHERE post_id=?', [postId]);
  for (const tag of tags) {
    await pool.execute('INSERT IGNORE INTO tags (name) VALUES (?)', [tag]);
    await pool.execute('INSERT IGNORE INTO post_tags (post_id,tag) VALUES (?,?)', [postId, tag]);
  }

  const [all] = await pool.query<RowDataPacket[]>('SELECT slug,status FROM posts');
  console.log(all);
  await pool.end();
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
