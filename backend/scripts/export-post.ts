import fs from 'node:fs';
import type { RowDataPacket } from 'mysql2';
import pool from '~/db';

async function main() {
  const [slug, out] = process.argv.slice(2);

  const [rows] = await pool.query<RowDataPacket[]>('SELECT * FROM posts WHERE slug=?', [slug]);
  const post = rows[0];
  if (!post) throw new Error(`Không có bài ${slug}`);

  const [tagRows] = await pool.query<RowDataPacket[]>('SELECT tag FROM post_tags WHERE post_id=?', [post.id]);
  post.related = typeof post.related === 'string' ? post.related : JSON.stringify(post.related);

  fs.writeFileSync(out, JSON.stringify({ p: post, tags: tagRows.map((row) => row.tag) }));
  await pool.end();
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
