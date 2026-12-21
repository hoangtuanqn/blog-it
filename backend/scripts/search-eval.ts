// npx tsx scripts/search-eval.ts keyword|retrieve|full|reference [posts|repo|library] [số ứng viên]
import { readFileSync } from 'fs';
import type { RowDataPacket } from 'mysql2';
import { AI_SEARCH } from '~/config/aiSearch';
import pool from '~/db';
import { corpus, type Kind } from '~/services/itemCorpus';
import { findItems } from '~/services/itemSearch';
import { findByNeed } from '~/services/needSearch';
import { rankPosts } from '~/services/postSearch';
import { searchDocs } from '~/services/searchIndex';

interface Case {
  kind: string;
  group?: string;
  q: string;
  expect: string[];
}

// giá Haiku 5.5, USD mỗi token
const PRICE = { input: 0.1e-6, output: 0.5e-6 };
const used = { input: 0, output: 0, calls: 0 };
const realFetch = globalThis.fetch;
// SDK lấy fetch lúc tạo client, mà client chỉ được tạo ở lượt tìm đầu tiên
globalThis.fetch = async (url, init) => {
  const response = await realFetch(url, init);
  if (String(url).includes('anthropic') && response.ok) {
    const { usage } = (await response.clone().json()) as { usage: { input_tokens: number; output_tokens: number } };
    used.input += usage.input_tokens;
    used.output += usage.output_tokens;
    used.calls++;
  }
  return response;
};

async function main() {
  const mode = process.argv[2] ?? 'keyword';
  // bản chuẩn để so: mọi cách giảm chi phí không được kém hơn nó
  if (mode === 'reference')
    Object.assign(AI_SEARCH, { candidates: 30, itemCandidates: 30, rerankEffort: 'medium', timeoutMs: 60_000 });
  const target = process.argv[3] ?? 'posts';
  if (process.argv[4])
    Object.assign(AI_SEARCH, { candidates: Number(process.argv[4]), itemCandidates: Number(process.argv[4]) });
  const times: number[] = [];
  let fallbacks = 0;

  const file = target === 'posts' ? 'search-eval.json' : 'search-eval-items.json';
  const all = JSON.parse(readFileSync(`scripts/${file}`, 'utf8')) as Case[];
  const cases = target === 'posts' ? all : all.filter((c) => c.kind === target);
  const [rows] = await pool.query<RowDataPacket[]>('SELECT id, slug FROM posts');
  const slugs = new Map(rows.map((row) => [row.id as string, row.slug as string]));
  const stats = new Map<string, { n: number; hit: number; mrr: number }>();
  const misses: string[] = [];

  for (const { kind: caseKind, group = '', q, expect } of cases) {
    // mục thư viện/repo: loại câu suy ra từ đáp án và số chữ
    const kind = target === 'posts' ? caseKind : !expect.length ? 'none' : q.includes(' ') ? 'need' : 'keyword';
    let ids: string[];
    const started = Date.now();
    if (mode === 'keyword') {
      if (target === 'posts') ids = rankPosts([...(await searchDocs()).values()], q);
      else {
        const items = (await corpus(target as Kind)).filter((item) => !group || item.group === group);
        ids = rankPosts(
          items.map((item) => item.doc),
          q,
        );
      }
    } else {
      const useAi = mode !== 'retrieve';
      const result = target === 'posts' ? await findByNeed(q, useAi) : await findItems(target as Kind, group, q, useAi);
      // LLM lỗi thì kết quả là bản chỉ lọc, đếm riêng để biết số đo có đại diện không
      if (useAi && !result.ai) fallbacks++;
      ids = result.items.map((item) => item.id);
    }
    times.push(Date.now() - started);
    const found = ids.slice(0, 5).map((id) => (target === 'posts' ? (slugs.get(id) as string) : id));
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
  if (fallbacks) console.log(`lượt AI lỗi, đã rơi về kết quả lọc: ${fallbacks}`);
  console.log(`độ trễ p95 ${times.sort((a, b) => a - b)[Math.floor(times.length * 0.95)]} ms`);
  if (used.calls) {
    const cost = (used.input * PRICE.input + used.output * PRICE.output) / used.calls;
    const input = Math.round(used.input / used.calls);
    const output = Math.round(used.output / used.calls);
    console.log(`mỗi lượt gọi LLM: ${input} token vào, ${output} token ra, ${cost.toFixed(6)} USD`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
