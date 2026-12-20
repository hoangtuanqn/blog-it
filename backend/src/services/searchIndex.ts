import type { RowDataPacket } from 'mysql2';
import { SEARCH } from '~/config/search';
import pool from '~/db';
import { buildDoc, type SearchDoc } from '~/services/postSearch';

async function loadPosts() {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT p.id, p.title, p.lede, p.meta_description, p.category, p.content_md,
       (SELECT GROUP_CONCAT(t.tag SEPARATOR ' ') FROM post_tags t WHERE t.post_id = p.id) AS tags, a.card
     FROM posts p LEFT JOIN post_ai a ON a.post_id = p.id WHERE p.status = 'published'`,
  );
  return new Map(
    rows.map((row) => {
      const summary = [row.lede, row.meta_description, row.category, row.tags, row.card].filter(Boolean).join(' ');
      return [row.id, buildDoc(row.id, { title: row.title, summary, body: row.content_md ?? '' })];
    }),
  );
}

// shortcut: chấm điểm trong bộ nhớ, đủ cho vài chục nghìn câu ngắn hoặc vài trăm bài; nhiều hơn thì chuyển sang FULLTEXT
function cached(load: () => Promise<Map<string, SearchDoc>>) {
  let cache: { at: number; docs: Promise<Map<string, SearchDoc>> } | undefined;
  return () => {
    if (cache && Date.now() - cache.at < SEARCH.indexTtlMs) return cache.docs;
    const entry = { at: Date.now(), docs: load() };
    cache = entry;
    entry.docs.catch(() => {
      if (cache === entry) cache = undefined;
    });
    return entry.docs;
  };
}

// tên chủ đề và tên đề tính vào điểm, để “golang channel” hay “hành vi devops” ra đúng câu
async function loadQuestions() {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT q.id, q.title, s.name AS setName, t.name AS topicName FROM interview_questions q
     JOIN interview_sets s ON s.id = q.set_id
     JOIN interview_topics t ON t.id = s.topic_id
     WHERE q.status = 'published'`,
  );
  return new Map(
    rows.map((row) => {
      // đề tên “Go” nhưng người tìm gõ “golang”
      const summary = `${row.topicName} ${row.setName}${row.setName === 'Go' ? ' golang' : ''}`;
      return [String(row.id), buildDoc(String(row.id), { title: row.title, summary, body: '' })];
    }),
  );
}

async function loadRepos() {
  const [rows] = await pool.query<RowDataPacket[]>('SELECT full_name, language, description, summary, tags FROM repos');
  return new Map(
    rows.map((row) => {
      const summary = `${row.summary ?? ''} ${row.tags} ${row.language}`;
      const doc = buildDoc(row.full_name, { title: row.full_name, summary, body: row.description });
      return [row.full_name as string, doc];
    }),
  );
}

export const repoDocs = cached(loadRepos);
export const searchDocs = cached(loadPosts);
export const questionDocs = cached(loadQuestions);
