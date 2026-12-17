import type { MetadataRoute } from 'next';
import { API_ROUTES } from '@/config/constants';
import { serverHttp } from '@/lib/http';
import { absUrl } from '@/lib/seo';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const res = await serverHttp.get<{ items: { path: string; updated_at: string }[] }>(API_ROUTES.interview.sitemap, {
    fetchOptions: { next: { revalidate } } as RequestInit,
  });
  // chưa có route này ở backend (404) thì trả sitemap tối thiểu thay vì làm hỏng build
  const items = res.status === 200 ? res.data.items : [];
  // trang đề không có dòng riêng trong DB nên suy từ đường dẫn câu hỏi, lấy ngày sửa mới nhất
  const sets = new Map<string, Date>();
  for (const item of items) {
    const path = item.path.slice(0, item.path.lastIndexOf('/'));
    const updated = new Date(item.updated_at);
    if (updated > (sets.get(path) ?? new Date(0))) sets.set(path, updated);
  }
  return [
    { url: absUrl('/phong-van'), changeFrequency: 'weekly' },
    { url: absUrl('/phong-van/bang-gia'), changeFrequency: 'monthly' },
    ...[...sets].map(([path, lastModified]) => ({ url: absUrl(`/phong-van/${path}`), lastModified })),
    ...items.map((item) => ({ url: absUrl(`/phong-van/${item.path}`), lastModified: new Date(item.updated_at) })),
  ];
}
