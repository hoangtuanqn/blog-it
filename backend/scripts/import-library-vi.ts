// Ghi mô tả tiếng Việt vào thư viện:  npx tsx scripts/import-library-vi.ts <file.json>
import fs from 'node:fs/promises';
import type { ResultSetHeader } from 'mysql2';
import db from '~/db';

type Row = { type: string; slug: string; description: string; detail?: unknown };

async function main() {
  const rows = JSON.parse(await fs.readFile(process.argv[2], 'utf8')) as Row[];
  const bad = rows.filter((row) => !row.type || !row.slug || !row.description || row.description.length > 300);
  if (bad.length)
    throw new Error(`Chưa ghi gì: ${bad.map((row) => row.slug).join(', ')} thiếu trường hoặc quá 300 ký tự`);
  const missing: string[] = [];
  for (const { type, slug, description, detail } of rows) {
    const [result] = await db.execute<ResultSetHeader>(
      'UPDATE library SET description_vi = ?, detail_vi = ? WHERE type = ? AND slug = ?',
      [description, detail ? JSON.stringify(detail) : null, type, slug],
    );
    if (!result.affectedRows) missing.push(`${type}/${slug}`);
  }
  console.log(`ghi ${rows.length - missing.length}/${rows.length} mô tả`);
  if (missing.length) throw new Error(`Không thấy trong DB: ${missing.join(', ')}`);
}

main()
  .catch((e) => {
    console.error((e as Error).message);
    process.exitCode = 1;
  })
  .finally(() => db.end());
