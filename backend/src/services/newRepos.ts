import type { RowDataPacket } from 'mysql2';
import { env } from '~/config/env';
import db from '~/db';

export type NewRepo = { name: string; stars: number; description: string; createdAt: string };

type Found = { full_name: string; stargazers_count: number; description: string | null; created_at: string };

const CACHE_MS = 60 * 60 * 1000;
const TIMEOUT_MS = 20 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

const since = (days: number) => new Date(Date.now() - days * DAY_MS).toISOString().slice(0, 10);

const queries = () => [
  `created:>${since(30)} stars:>500`,
  `topic:agent-skills created:>${since(90)} stars:>100`,
  `topic:mcp created:>${since(90)} stars:>200`,
];

/** Gộp kết quả các lượt tìm, bỏ repo đã có trong Kho, nhiều sao đứng trước. */
export function pickNewRepos(found: Found[], have: string[]): NewRepo[] {
  const seen = new Set(have.map((name) => name.toLowerCase()));
  const items: NewRepo[] = [];
  for (const repo of found) {
    const key = repo.full_name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    items.push({
      name: repo.full_name,
      stars: repo.stargazers_count,
      description: repo.description ?? '',
      createdAt: repo.created_at,
    });
  }
  return items.sort((a, b) => b.stars - a.stars);
}

async function search(query: string): Promise<Found[]> {
  const url = `https://api.github.com/search/repositories?${new URLSearchParams({ q: query, sort: 'stars', per_page: '50' })}`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${env.githubToken}`, 'User-Agent': 'repo-import' },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`GitHub search lỗi ${res.status}`);
  return ((await res.json()) as { items: Found[] }).items;
}

let cache: { at: number; found: Found[] } | undefined;

// shortcut: chưa nhớ repo đã bỏ qua; thêm bảng khi danh sách lặp lại gây phiền
export async function newRepos() {
  if (!cache || Date.now() - cache.at > CACHE_MS) {
    cache = { at: Date.now(), found: (await Promise.all(queries().map(search))).flat() };
  }
  const [rows] = await db.query<RowDataPacket[]>('SELECT full_name FROM repos');
  return pickNewRepos(
    cache.found,
    rows.map((row) => row.full_name as string),
  );
}
