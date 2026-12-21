// Nhập file của export-library vào bảng library. Chỉ thêm mục chưa có, không ghi đè mục đã có (giữ bản dịch):
//   node dist/scripts/import-library-rows.js library.json.gz
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import db from '~/db';

const BATCH = 100;
const COLUMNS = [
  'type',
  'slug',
  'name',
  'category',
  'description',
  'description_vi',
  'detail_vi',
  'author',
  'downloads',
  'weekly',
  'install',
  'source_url',
  'content',
  'files',
];

async function main() {
  const rows = JSON.parse(gunzipSync(readFileSync(process.argv[2])).toString()) as Record<string, unknown>[];
  let added = 0;
  for (let i = 0; i < rows.length; i += BATCH) {
    const [result] = await db.query(`INSERT IGNORE INTO library (${COLUMNS.join(', ')}) VALUES ?`, [
      rows.slice(i, i + BATCH).map((row) => COLUMNS.map((column) => row[column] ?? null)),
    ]);
    added += (result as { affectedRows: number }).affectedRows;
  }
  console.log(`file có ${rows.length} mục, thêm mới ${added}`);
}

main()
  .catch((e) => {
    console.error((e as Error).message);
    process.exitCode = 1;
  })
  .finally(() => db.end());
