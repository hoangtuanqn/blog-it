import fs from 'node:fs';
import pool from '~/db';

interface PageRow {
  slug: string;
  title: string;
  meta_description: string;
  content_md: string;
}

const UPSERT = `
  INSERT INTO pages (id, slug, title, meta_description, content_md, status, created_at, updated_at)
  VALUES (UUID(), ?, ?, ?, ?, 'published', NOW(), NOW())
  ON DUPLICATE KEY UPDATE title = VALUES(title), meta_description = VALUES(meta_description),
    content_md = VALUES(content_md), updated_at = NOW()`;

async function main() {
  const file = process.argv[2];
  if (!file) throw new Error('Cách dùng: import-pages <file.json>');
  const rows: PageRow[] = JSON.parse(fs.readFileSync(file, 'utf8'));
  for (const row of rows) {
    await pool.query(UPSERT, [row.slug, row.title, row.meta_description, row.content_md]);
    console.log('ok', row.slug);
  }
  await pool.end();
}

main();
