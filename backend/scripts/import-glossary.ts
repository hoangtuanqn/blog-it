// Thêm hoặc cập nhật thuật ngữ từ data/glossary.json (chạy lại bao nhiêu lần cũng được)
//   local: npx tsx scripts/import-glossary.ts
//   VPS:   node dist/scripts/import-glossary.js (chạy từ thư mục backend)
import fs from 'node:fs/promises';
import path from 'node:path';
import db from '../src/db';

type Term = { slug: string; term: string; short_desc: string; body_md: string };

const FILE = path.resolve('data/glossary.json');
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

async function main() {
  const terms = JSON.parse(await fs.readFile(FILE, 'utf8')) as Term[];
  const bad = terms.filter((t) => !SLUG.test(t.slug) || !t.term || !t.short_desc || !t.body_md);
  if (bad.length) throw new Error(`Thuật ngữ sai định dạng: ${bad.map((t) => t.slug).join(', ')}`);

  for (const t of terms) {
    await db.execute(
      `INSERT INTO glossary_terms (slug, term, short_desc, body_md) VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE term = VALUES(term), short_desc = VALUES(short_desc), body_md = VALUES(body_md)`,
      [t.slug, t.term, t.short_desc, t.body_md],
    );
  }
  console.log(`Đã lưu ${terms.length} thuật ngữ`);
}

main().finally(() => db.end());
