require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

const toDate = (s) => (s ? new Date(s).toISOString().slice(0, 19).replace('T', ' ') : new Date().toISOString().slice(0, 19).replace('T', ' '));

(async () => {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    charset: 'utf8mb4',
    allowPublicKeyRetrieval: true,
    multipleStatements: true,
  });
  await conn.query(fs.readFileSync(path.join(__dirname, '../src/sql/schema.sql'), 'utf8'));
  const db = JSON.parse(fs.readFileSync(path.join(__dirname, '../../legacy/data/db.json'), 'utf8'));

  for (const p of db.posts) {
    const thumb = p.thumbnail && !p.thumbnail.startsWith('/') && !/^https?:/.test(p.thumbnail) ? '/' + p.thumbnail : p.thumbnail || '';
    await conn.execute(
      `INSERT INTO posts (id, slug, title, meta_description, lede, category, read_minutes, thumbnail, status, author, content_md, created_at, updated_at, related)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)
       ON DUPLICATE KEY UPDATE slug=VALUES(slug), title=VALUES(title), meta_description=VALUES(meta_description), lede=VALUES(lede),
         category=VALUES(category), read_minutes=VALUES(read_minutes), thumbnail=VALUES(thumbnail), status=VALUES(status), author=VALUES(author),
         content_md=VALUES(content_md), created_at=VALUES(created_at), updated_at=VALUES(updated_at), related=VALUES(related)`,
      [p.id, p.slug, p.title, p.meta_description || '', p.lede || '', p.category || '', p.read_minutes || 1, thumb,
        'published', p.author || '', p.content_md || '', toDate(p.created_at), toDate(p.updated_at), JSON.stringify(p.related || [])]
    );
    await conn.execute('DELETE FROM post_tags WHERE post_id = ?', [p.id]);
    for (const tag of p.tags || []) {
      await conn.execute('INSERT IGNORE INTO tags (name) VALUES (?)', [tag]);
      await conn.execute('INSERT IGNORE INTO post_tags (post_id, tag) VALUES (?, ?)', [p.id, tag]);
    }
  }
  console.log(`Seeded ${db.posts.length} posts`);
  await conn.end();
})().catch((e) => { console.error(e.message); process.exit(1); });
