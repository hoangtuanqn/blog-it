import { ADMIN_LIST_LIMIT, ADMIN_PAGE_SIZE, SEARCH_MAX } from '~/config/constants';

const PAGE_MAX = 100_000;

const whole = (raw: unknown, fallback: number, max: number) =>
  Math.min(Math.max(Math.floor(Number(raw)) || fallback, 1), max);

/** Tham số chung của mọi danh sách admin; ký tự đại diện của LIKE được vô hiệu để tìm đúng nguyên văn. */
export function listInput(query: Record<string, unknown>) {
  const text = (name: string) => {
    const value = query[name];
    return typeof value === 'string' ? value.trim().slice(0, SEARCH_MAX) : '';
  };
  const page = whole(query.page, 1, PAGE_MAX);
  const perPage = whole(query.perPage, ADMIN_PAGE_SIZE, ADMIN_LIST_LIMIT);
  const q = text('q');
  return { q, text, perPage, offset: (page - 1) * perPage, like: `%${q.replace(/[\\%_]/g, '\\$&')}%` };
}

export function sqlFilter() {
  const clauses: string[] = [];
  const params: unknown[] = [];
  return {
    params,
    add(clause: string, ...values: unknown[]) {
      clauses.push(clause);
      params.push(...values);
    },
    where: () => (clauses.length ? `WHERE ${clauses.join(' AND ')}` : ''),
  };
}
