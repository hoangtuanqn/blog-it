import type { RowDataPacket } from 'mysql2';
import pool from '~/db';
import { MEDIA_MIGRATION_PREFIX } from '~/config/constants';

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

async function main() {
  const [posts] = await pool.query<RowDataPacket[]>('SELECT id, slug, thumbnail, content_md FROM posts');

  for (const post of posts) {
    const prefix = MEDIA_MIGRATION_PREFIX[post.slug] ?? post.slug.replace(/-la-gi$/, '-');
    const oldPath = new RegExp(`(/?)assets/(${escapeRegExp(prefix)}[^\\s)"']+)`, 'g');
    const toNewPath = (_: string, slash: string, file: string) => `${slash}media/${post.slug}/${file}`;

    const thumbnail = post.thumbnail.replace(oldPath, toNewPath);
    const content = post.content_md.replace(oldPath, toNewPath);
    if (thumbnail === post.thumbnail && content === post.content_md) continue;

    await pool.execute('UPDATE posts SET thumbnail=?, content_md=? WHERE id=?', [thumbnail, content, post.id]);
    console.log('updated', post.slug, thumbnail);
  }
  await pool.end();
}

main();
