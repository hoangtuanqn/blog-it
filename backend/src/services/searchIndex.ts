import type { RowDataPacket } from 'mysql2';
import { SEARCH } from '~/config/search';
import pool from '~/db';
import { buildDoc, type SearchDoc } from '~/services/postSearch';

let cache: { at: number; docs: Promise<Map<string, SearchDoc>> } | undefined;

async function load() {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT p.id, p.title, p.lede, p.meta_description, p.category, p.content_md,
       (SELECT GROUP_CONCAT(t.tag SEPARATOR ' ') FROM post_tags t WHERE t.post_id = p.id) AS tags
     FROM posts p WHERE p.status = 'published'`,
  );
  return new Map(
    rows.map((row) => {
      const summary = [row.lede, row.meta_description, row.category, row.tags].filter(Boolean).join(' ');
      return [row.id, buildDoc(row.id, { title: row.title, summary, body: row.content_md ?? '' })];
    }),
  );
}

// shortcut: chấm điểm trong bộ nhớ, đủ cho vài trăm bài; nhiều hơn thì chuyển sang FULLTEXT (phải đổi schema)
export function searchDocs() {
  if (cache && Date.now() - cache.at < SEARCH.indexTtlMs) return cache.docs;
  const entry = { at: Date.now(), docs: load() };
  cache = entry;
  entry.docs.catch(() => {
    if (cache === entry) cache = undefined;
  });
  return entry.docs;
}
