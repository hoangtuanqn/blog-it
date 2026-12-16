// Writes the email templates to HTML files so you can open them in a browser before anything is sent.
//   node scripts/preview-mail.js [outDir]
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const db = require('../src/db');
const { renderDigest } = require('../src/mail');

(async () => {
  const out = process.argv[2] || '.';
  const user = { name: 'Tuấn', email: 'you@example.com' };
  const [posts] = await db.query("SELECT slug, title, lede, meta_description, category, read_minutes, thumbnail FROM posts WHERE status = 'published' ORDER BY created_at DESC LIMIT 3");
  const tok = 'a'.repeat(32);
  fs.writeFileSync(path.join(out, 'mail-digest.html'), renderDigest(user, tok, posts).html);
  console.log('wrote mail-digest.html in', path.resolve(out));
  await db.end();
})();
