import fs from 'node:fs';
import type { RowDataPacket } from 'mysql2';
import pool from '~/db';
import { parseFbPostInput } from '~/services/fbPost';

/** Dùng: tsx scripts/import-fb-post.ts <file.json>, file là một object hoặc mảng (Facebook cá nhân, TikTok, YouTube). */
async function main() {
  const raw = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  for (const item of Array.isArray(raw) ? raw : [raw]) {
    const input = parseFbPostInput(item);
    if ('error' in input) throw new Error(`${item?.title ?? '(không tiêu đề)'}: ${input.error}`);
    const [found] = await pool.query<RowDataPacket[]>(
      'SELECT id FROM fb_posts WHERE post_slug = ? AND mode = ? AND post_slug <> ""',
      [input.post_slug, input.mode],
    );
    if (found[0]) {
      await pool.query('UPDATE fb_posts SET ? WHERE id = ?', [input, found[0].id]);
    } else {
      await pool.query('INSERT INTO fb_posts SET ?', [input]);
    }
    console.log(found[0] ? 'updated' : 'inserted', input.mode, input.title);
  }
  await pool.end();
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
