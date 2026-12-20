// npx tsx scripts/search-eval.ts keyword|retrieve|full|reference
import { readFileSync } from 'fs';
import type { RowDataPacket } from 'mysql2';
import { AI_SEARCH } from '~/config/aiSearch';
import pool from '~/db';
import { findByNeed } from '~/services/needSearch';
import { rankPosts } from '~/services/postSearch';
import { searchDocs } from '~/services/searchIndex';

interface Case {
  kind: string;
  q: string;
  expect: string[];
}

async function main() {
  const mode = process.argv[2] ?? 'keyword';
  // bản chuẩn để so: mọi cách giảm chi phí không được kém hơn nó
  if (mode === 'reference') Object.assign(AI_SEARCH, { candidates: 30, rerankEffort: 'medium' });

  const cases = JSON.parse(readFileSync('scripts/search-eval.json', 'utf8')) as Case[];
  const [rows] = await pool.query<RowDataPacket[]>('SELECT id, slug FROM posts');
  const slugs = new Map(rows.map((row) => [row.id as string, row.slug as string]));
  const stats = new Map<string, { n: number; hit: number; mrr: number }>();
  const misses: string[] = [];

  for (const { kind, q, expect } of cases) {
    let ids: string[];
    if (mode === 'keyword') ids = rankPosts([...(await searchDocs()).values()], q);
    else {
      const result = await findByNeed(q, mode !== 'retrieve');
      // LLM lỗi thì số đo không còn là của bản đầy đủ
      if (mode !== 'retrieve' && !result.ai) throw new Error(`No AI answer for "${q}"`);
      ids = result.items.map((item) => item.id);
    }
    const found = ids.slice(0, 5).map((id) => slugs.get(id) as string);
    const rank = found.findIndex((slug) => expect.includes(slug));
    const hit = expect.length ? rank >= 0 && rank < 3 : !found.length;
    const stat = stats.get(kind) ?? { n: 0, hit: 0, mrr: 0 };
    stats.set(kind, { n: stat.n + 1, hit: stat.hit + Number(hit), mrr: stat.mrr + (rank >= 0 ? 1 / (rank + 1) : 0) });
    if (!hit) misses.push(`[${kind}] ${q} -> ${found.join(', ') || '(không có)'}`);
  }

  console.log(misses.join('\n'));
  for (const [kind, { n, hit, mrr }] of stats) {
    const rank = kind === 'none' ? '' : ` MRR@5 ${(mrr / n).toFixed(2)}`;
    console.log(`${kind}: ${kind === 'none' ? 'trả rỗng đúng' : 'hit@3'} ${hit}/${n}${rank}`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
