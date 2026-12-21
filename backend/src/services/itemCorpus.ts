import type { RowDataPacket } from 'mysql2';
import { AI_SEARCH } from '~/config/aiSearch';
import { LIBRARY_HIDDEN } from '~/config/libraryHidden';
import db from '~/db';
import { buildDoc, type SearchDoc } from '~/services/postSearch';

export type Kind = 'repo' | 'library';

export interface Item {
  id: string;
  /** Loại trong thư viện (skills, agents…); kho repo không chia nhóm */
  group: string;
  /** Văn bản tạo vector */
  text: string;
  /** Vài chữ cho AI chọn */
  snippet: string;
  title: string;
  doc: SearchDoc;
}

const clip = (value: string, max: number) => (value.length > max ? `${value.slice(0, max - 1)}…` : value);
const lines = (...parts: (string | null | undefined)[]) => parts.filter(Boolean).join('\n');

async function loadRepos(): Promise<Item[]> {
  const [rows] = await db.query<RowDataPacket[]>(
    'SELECT full_name, language, description, summary, tags FROM repos WHERE archived = 0',
  );
  return rows.map((row) => {
    const brief = row.summary || row.description;
    return {
      id: row.full_name,
      group: '',
      title: row.full_name,
      text: clip(lines(row.full_name, row.summary, row.description, row.tags, row.language), AI_SEARCH.itemText),
      snippet: clip(`${row.language ? `(${row.language}) ` : ''}${brief}`, AI_SEARCH.itemSnippet),
      doc: buildDoc(row.full_name, {
        title: row.full_name,
        summary: `${row.summary ?? ''} ${row.tags} ${row.language}`,
        body: row.description,
      }),
    };
  });
}

interface Detail {
  use?: string;
  when?: string[];
}

function parseDetail(value: string | null): Detail {
  try {
    return (JSON.parse(value ?? 'null') as Detail | null) ?? {};
  } catch {
    return {};
  }
}

async function loadLibrary(): Promise<Item[]> {
  const [rows] = await db.query<RowDataPacket[]>(
    `SELECT type, slug, name, category, description, description_vi, detail_vi FROM library
     WHERE CONCAT(type, '/', slug) NOT IN (?)`,
    [LIBRARY_HIDDEN],
  );
  return rows.map((row) => {
    const { use, when = [] } = parseDetail(row.detail_vi);
    const brief = row.description_vi || row.description;
    const name = String(row.name).replace(/[-_]+/g, ' ');
    return {
      id: `${row.type}/${row.slug}`,
      group: row.type,
      title: row.name,
      text: clip(
        lines(name, row.description_vi, use, when.join('; '), row.description, row.category),
        AI_SEARCH.itemText,
      ),
      snippet: clip(`${brief} ${when.length ? `Dùng khi: ${when.slice(0, 2).join('; ')}` : ''}`, AI_SEARCH.itemSnippet),
      doc: buildDoc(`${row.type}/${row.slug}`, {
        title: row.name,
        summary: `${brief} ${row.category}`,
        body: row.description,
      }),
    };
  });
}

const LOADERS: Record<Kind, () => Promise<Item[]>> = { repo: loadRepos, library: loadLibrary };
const cache = new Map<Kind, { at: number; items: Promise<Item[]> }>();

export function corpus(kind: Kind): Promise<Item[]> {
  const hit = cache.get(kind);
  if (hit && Date.now() - hit.at < AI_SEARCH.corpusTtlMs) return hit.items;
  const entry = { at: Date.now(), items: LOADERS[kind]() };
  cache.set(kind, entry);
  entry.items.catch(() => cache.delete(kind));
  return entry.items;
}
