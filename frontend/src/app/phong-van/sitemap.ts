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
  return [
    { url: absUrl('/phong-van'), changeFrequency: 'weekly' },
    { url: absUrl('/phong-van/bang-gia'), changeFrequency: 'monthly' },
    ...items.map((item) => ({ url: absUrl(`/phong-van/${item.path}`), lastModified: new Date(item.updated_at) })),
  ];
}
