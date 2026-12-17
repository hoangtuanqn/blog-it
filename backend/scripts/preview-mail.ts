// Writes the email templates to HTML files so you can open them in a browser before anything is sent.
//   npx tsx scripts/preview-mail.ts [outDir]
import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import type { RowDataPacket } from 'mysql2';
import db from '../src/db';
import { renderDigest } from '../src/mail';

(async () => {
  const out = process.argv[2] || '.';
  const user = { name: 'Tuấn', email: 'you@example.com' };
  const [posts] = await db.query<RowDataPacket[]>("SELECT slug, title, lede, meta_description, category, read_minutes, thumbnail FROM posts WHERE status = 'published' ORDER BY created_at DESC LIMIT 3");
  const tok = 'a'.repeat(32);
  fs.writeFileSync(path.join(out, 'mail-digest.html'), renderDigest(user, tok, posts as Parameters<typeof renderDigest>[2]).html);
  console.log('wrote mail-digest.html in', path.resolve(out));
  await db.end();
})();
