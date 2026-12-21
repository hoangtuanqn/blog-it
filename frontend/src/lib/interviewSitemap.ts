import { API_ROUTES, MIN_INDEXABLE, REVALIDATE_SECONDS } from '@/config/constants';
import { serverHttp } from '@/lib/http';
import { absUrl } from '@/lib/seo';

type Item = { path: string; updated_at: string };

export async function sitemapItems() {
  const res = await serverHttp.get<{ items: Item[] }>(API_ROUTES.interview.sitemap, {
    fetchOptions: { next: { revalidate: REVALIDATE_SECONDS } } as RequestInit,
  });
  // chưa có route này ở backend (404) thì trả sitemap rỗng thay vì làm hỏng build
  return res.status === 200 ? res.data.items : [];
}

export const topicOf = (item: Item) => item.path.split('/')[0];

/** Trang đề không có dòng riêng trong DB nên suy từ đường dẫn câu hỏi, lấy ngày sửa mới nhất. */
export function topicEntries(items: Item[]) {
  const sets = new Map<string, string>();
  const sizes = new Map<string, number>();
  for (const item of items) {
    const set = item.path.slice(0, item.path.lastIndexOf('/'));
    sizes.set(set, (sizes.get(set) ?? 0) + 1);
    const updated = new Date(item.updated_at).toISOString();
    if (updated > (sets.get(set) ?? '')) sets.set(set, updated);
  }
  // bộ đề quá ít câu bị noindex nên không đưa trang bộ đề vào sitemap (trang câu hỏi vẫn giữ)
  const indexableSets = [...sets].filter(([set]) => (sizes.get(set) ?? 0) >= MIN_INDEXABLE.interviewQuestions);
  return [...indexableSets, ...items.map((item) => [item.path, new Date(item.updated_at).toISOString()] as const)].map(
    ([path, lastModified]) => ({ url: absUrl(`/phong-van/${path}`), lastModified }),
  );
}

export function xmlResponse(body: string) {
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n${body}\n`, {
    headers: { 'Content-Type': 'application/xml' },
  });
}
