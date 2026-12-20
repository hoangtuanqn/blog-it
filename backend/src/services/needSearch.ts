import type { RowDataPacket } from 'mysql2';
import { AI_SEARCH } from '~/config/aiSearch';
import { SECONDS_PER_DAY } from '~/config/constants';
import { env } from '~/config/env';
import pool from '~/db';
import { embed } from '~/services/aiIndex';
import { rerank, type Candidate } from '~/services/needRerank';
import { rankPosts } from '~/services/postSearch';
import { searchDocs } from '~/services/searchIndex';

export const needSearchEnabled = () => Boolean(env.openaiApiKey);

interface Indexed extends Omit<Candidate, 'heading'> {
  id: string;
  cardVector?: Float32Array;
  chunks: { heading: string; vector: Float32Array }[];
}

export interface Found {
  id: string;
  reason: string;
  heading: string;
}

export interface Result {
  items: Found[];
  ai: boolean;
}

/** Gộp nhiều bảng xếp hạng: chỉ cần thứ hạng, không phải quy đổi thang điểm của từng nguồn. */
export function fuse(rankings: string[][], k = AI_SEARCH.rrfK): string[] {
  const scores = new Map<string, number>();
  for (const ranking of rankings) {
    ranking.forEach((id, rank) => scores.set(id, (scores.get(id) ?? 0) + 1 / (k + rank + 1)));
  }
  return [...scores].sort((a, b) => b[1] - a[1]).map(([id]) => id);
}

const similarity = (a: Float32Array, b: Float32Array) => {
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += a[i] * b[i];
  return sum;
};

const toVector = (blob: Buffer) => new Float32Array(Uint8Array.from(blob).buffer);

async function loadIndex() {
  const [posts] = await pool.query<RowDataPacket[]>(
    `SELECT p.id, p.title, a.card, a.excludes FROM posts p JOIN post_ai a ON a.post_id = p.id
     WHERE p.status = 'published'`,
  );
  const byId = new Map<string, Indexed>(posts.map((row) => [row.id, { ...(row as Indexed), chunks: [] }]));
  const [rows] = await pool.query<RowDataPacket[]>('SELECT post_id, idx, heading, vec FROM post_vectors');
  for (const row of rows) {
    const post = byId.get(row.post_id);
    if (!post) continue;
    if (row.idx === 0) post.cardVector = toVector(row.vec);
    else post.chunks.push({ heading: row.heading, vector: toVector(row.vec) });
  }
  return byId;
}

const answers = new Map<string, Result>();
let cache: { version: string; posts: Map<string, Indexed> } | undefined;

// chỉ nạp lại vector khi bài hoặc chỉ mục đổi
async function currentIndex() {
  const [[row]] = await pool.query<RowDataPacket[]>(
    `SELECT COUNT(*) AS total, MAX(a.updated_at) AS indexed, MAX(p.updated_at) AS edited
     FROM posts p JOIN post_ai a ON a.post_id = p.id WHERE p.status = 'published'`,
  );
  const version = `${row.total}|${row.indexed}|${row.edited}`;
  if (cache?.version !== version) {
    cache = { version, posts: await loadIndex() };
    answers.clear();
  }
  return cache.posts;
}

let spent = { day: 0, calls: 0 };
function withinBudget() {
  const day = Math.floor(Date.now() / (SECONDS_PER_DAY * 1000));
  if (spent.day !== day) spent = { day, calls: 0 };
  return spent.calls++ < AI_SEARCH.dailyRerankMax;
}

export const normalizeQuery = (query: string) => query.normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim();

export async function retrieve(query: string) {
  const posts = await currentIndex();
  const [[vector], docs] = await Promise.all([embed([query]), searchDocs()]);
  const scored = [...posts.values()].map((post) => {
    let best = { heading: '', score: -1 };
    for (const chunk of post.chunks) {
      const score = similarity(vector, chunk.vector);
      if (score > best.score) best = { heading: chunk.heading, score };
    }
    return { post, best, card: post.cardVector ? similarity(vector, post.cardVector) : -1 };
  });
  const byCard = [...scored].sort((a, b) => b.card - a.card).map((s) => s.post.id);
  const byChunk = [...scored].sort((a, b) => b.best.score - a.best.score).map((s) => s.post.id);
  const byKeyword = rankPosts([...docs.values()], query).filter((id) => posts.has(id));
  const headings = new Map(scored.map((s) => [s.post.id, s.best.heading]));
  return fuse([byKeyword, byCard, byChunk])
    .slice(0, AI_SEARCH.candidates)
    .map((id) => ({ ...(posts.get(id) as Indexed), heading: headings.get(id) ?? '' }));
}

/** `useAi = false`: chỉ lọc, không tốn LLM (agent bên ngoài tự suy luận được). */
export async function findByNeed(query: string, useAi = true): Promise<Result> {
  const q = normalizeQuery(query);
  await currentIndex();
  const key = `${useAi}|${q}`;
  const cached = answers.get(key);
  if (cached) return cached;

  const candidates = await retrieve(q);
  const plain = (): Result => ({
    items: candidates.slice(0, AI_SEARCH.picks).map(({ id, heading }) => ({ id, heading, reason: '' })),
    ai: false,
  });
  if (!useAi || !candidates.length || !env.anthropicApiKey || !withinBudget()) return plain();

  try {
    const picks = await rerank(q, candidates);
    const result = {
      items: picks.map(({ index, reason }) => ({
        id: candidates[index].id,
        heading: candidates[index].heading,
        reason,
      })),
      ai: true,
    };
    if (answers.size >= AI_SEARCH.cacheMax) answers.delete(answers.keys().next().value as string);
    answers.set(key, result);
    return result;
  } catch (e) {
    console.error('[need-search] rerank failed', e);
    return plain();
  }
}

export async function logQuery(query: string, { items, ai }: Result) {
  if (items.length && ai) return;
  await pool
    .query('INSERT INTO search_log (q, used_ai, results) VALUES (?, ?, ?)', [
      normalizeQuery(query).slice(0, AI_SEARCH.queryMax),
      ai,
      items.length,
    ])
    .catch((e) => console.error('[need-search] log failed', e));
}
