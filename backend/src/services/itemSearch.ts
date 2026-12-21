import type { RowDataPacket } from 'mysql2';
import { AI_SEARCH } from '~/config/aiSearch';
import { env } from '~/config/env';
import db from '~/db';
import { embed } from '~/services/aiIndex';
import { spentToday } from '~/services/aiUsage';
import { corpus, type Item, type Kind } from '~/services/itemCorpus';
import { rerank } from '~/services/needRerank';
import { fuse, normalizeQuery, type Result } from '~/services/needSearch';
import { rankPosts } from '~/services/postSearch';

const toVector = (blob: Buffer) => new Float32Array(Uint8Array.from(blob).buffer);

const vectors = new Map<Kind, { version: string; byId: Promise<Map<string, Float32Array>> }>();
const answers = new Map<string, Result>();

// chỉ nạp lại vector khi chỉ mục đổi; 10 nghìn mục khoảng 60 MB
async function vectorsOf(kind: Kind) {
  const [[row]] = await db.query<RowDataPacket[]>(
    'SELECT COUNT(*) AS total, MAX(updated_at) AS at FROM item_vectors WHERE kind = ?',
    [kind],
  );
  const version = `${row.total}|${row.at}`;
  const hit = vectors.get(kind);
  if (hit?.version === version) return hit.byId;

  const byId = db
    .query<RowDataPacket[]>('SELECT item_id, vec FROM item_vectors WHERE kind = ?', [kind])
    .then(([rows]) => new Map(rows.map((r) => [r.item_id as string, toVector(r.vec)])));
  vectors.set(kind, { version, byId });
  byId.catch(() => vectors.delete(kind));
  answers.clear();
  return byId;
}

const dot = (a: Float32Array, b: Float32Array) => {
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += a[i] * b[i];
  return sum;
};

async function candidatesFor(kind: Kind, group: string, query: string) {
  const [items, byId] = await Promise.all([corpus(kind), vectorsOf(kind)]);
  const pool = group ? items.filter((item) => item.group === group) : items;
  const [queryVector] = await embed([query], 'search');
  const byMeaning = pool
    .flatMap((item) => {
      const vector = byId.get(item.id);
      return vector ? [{ id: item.id, score: dot(queryVector, vector) }] : [];
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, AI_SEARCH.vectorPool)
    .map((hit) => hit.id);
  const byKeyword = rankPosts(
    pool.map((item) => item.doc),
    query,
  ).slice(0, AI_SEARCH.vectorPool);
  const lookup = new Map(pool.map((item) => [item.id, item]));
  return fuse([byKeyword, byMeaning])
    .slice(0, AI_SEARCH.itemCandidates)
    .map((id) => lookup.get(id) as Item);
}

/** `useAi = false`: chỉ lọc, không tốn LLM. */
export async function findItems(kind: Kind, group: string, query: string, useAi = true): Promise<Result> {
  const q = normalizeQuery(query);
  const key = `${kind}|${group}|${useAi}|${q}`;
  await vectorsOf(kind);
  const cached = answers.get(key);
  if (cached) return cached;

  const candidates = await candidatesFor(kind, group, q);
  const plain = (): Result => ({
    items: candidates.slice(0, AI_SEARCH.picks).map(({ id }) => ({ id, heading: '', reason: '' })),
    ai: false,
  });
  if (!useAi || !candidates.length || !env.anthropicApiKey) return plain();
  if ((await spentToday()) >= AI_SEARCH.dailyBudgetUsd) return plain();

  try {
    const cards = candidates.map((item) => ({ title: item.title, card: item.snippet, excludes: '', heading: '' }));
    const picks = await rerank(q, cards, undefined, true);
    const result = {
      items: picks.map(({ index, reason }) => ({ id: candidates[index].id, heading: '', reason })),
      ai: true,
    };
    if (answers.size >= AI_SEARCH.cacheMax) answers.delete(answers.keys().next().value as string);
    answers.set(key, result);
    return result;
  } catch (e) {
    console.error('[item-search] rerank failed', e);
    return plain();
  }
}
