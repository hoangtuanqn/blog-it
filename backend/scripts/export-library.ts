// Xuất các mục thư viện đã có nguồn thật (bỏ mục chỉ có tên) ra file nén, để chép lên VPS:
//   npx tsx scripts/export-library.ts library.json.gz
import { writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import type { RowDataPacket } from 'mysql2';
import { PLACEHOLDER_SOURCE } from '~/config/libraryHidden';
import db from '~/db';

async function main() {
  const [rows] = await db.query<RowDataPacket[]>('SELECT * FROM library WHERE source_url NOT LIKE ?', [
    PLACEHOLDER_SOURCE,
  ]);
  writeFileSync(process.argv[2], gzipSync(JSON.stringify(rows)));
  console.log(`xuất ${rows.length} mục`);
}

main()
  .catch((e) => {
    console.error((e as Error).message);
    process.exitCode = 1;
  })
  .finally(() => db.end());
