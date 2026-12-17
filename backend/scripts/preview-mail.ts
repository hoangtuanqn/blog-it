import fs from 'fs';
import path from 'path';
import type { RowDataPacket } from 'mysql2';
import db from '~/db';
import { renderDigest } from '~/mail';

const SAMPLE_USER = { name: 'Tuấn', email: 'you@example.com' };
const SAMPLE_TOKEN = 'a'.repeat(32);
const OUTPUT_FILE = 'mail-digest.html';
const SAMPLE_POSTS = 3;

async function main() {
  const outDir = process.argv[2] || '.';

  const [posts] = await db.query<RowDataPacket[]>(
    `SELECT slug, title, lede, meta_description, category, read_minutes, thumbnail
     FROM posts WHERE status = 'published' ORDER BY created_at DESC LIMIT ?`,
    [SAMPLE_POSTS],
  );

  const { html } = renderDigest(SAMPLE_USER, SAMPLE_TOKEN, posts as Parameters<typeof renderDigest>[2]);
  fs.writeFileSync(path.join(outDir, OUTPUT_FILE), html);
  console.log(`wrote ${OUTPUT_FILE} in`, path.resolve(outDir));
  await db.end();
}

main();
