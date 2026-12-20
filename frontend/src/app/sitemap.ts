import type { MetadataRoute } from 'next';
import { getCategories, getLibrarySlugs, getPosts, getRepoSlugs, getTags } from '@/lib/api';
import { itemHref } from '@/app/ai-templates/_components/ItemCard';
import { categoryHref } from '@/lib/format';
import { PAGE_SIZE, REVALIDATE_SECONDS } from '@/config/constants';
import { absUrl } from '@/lib/seo';

export const revalidate = 3600;

// máy chủ trả tối đa 100 bài mỗi lần, nên phải lấy theo từng trang cho đủ
async function allPosts() {
  const first = await getPosts({ limit: PAGE_SIZE.sitemap }, REVALIDATE_SECONDS);
  const items = [...first.items];
  while (items.length < first.total) {
    const next = await getPosts({ limit: PAGE_SIZE.sitemap, offset: items.length }, REVALIDATE_SECONDS);
    if (!next.items.length) break;
    items.push(...next.items);
  }
  return items;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [items, categories, tags, repos, library] = await Promise.all([
    allPosts(),
    getCategories(REVALIDATE_SECONDS),
    getTags(),
    getRepoSlugs(),
    getLibrarySlugs(),
  ]);
  const latest = items.reduce((m, p) => Math.max(m, +new Date(p.updated_at)), 0);
  return [
    { url: absUrl('/'), lastModified: latest ? new Date(latest) : undefined, changeFrequency: 'daily', priority: 1 },
    ...items.map((p) => ({
      url: absUrl(`/${p.slug}`),
      lastModified: new Date(p.updated_at),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
    ...categories.map((c) => ({
      url: absUrl(categoryHref(c.name)),
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    })),
    ...tags.map((t) => ({
      url: absUrl(`/tag/${encodeURIComponent(t.name)}`),
      changeFrequency: 'weekly' as const,
      priority: 0.4,
    })),
    ...['/topics', '/series', '/phong-van', '/kho-repo', '/ai-templates', '/kho-repo/tang-sao'].map((p) => ({
      url: absUrl(p),
      changeFrequency: 'weekly' as const,
      priority: 0.5,
    })),
    ...repos.map((slug) => ({ url: absUrl(`/kho-repo/${slug}`), changeFrequency: 'weekly' as const, priority: 0.4 })),
    ...library.items.map((item) => ({
      url: absUrl(itemHref(item)),
      changeFrequency: 'monthly' as const,
      priority: 0.3,
    })),
    { url: absUrl('/about'), changeFrequency: 'yearly', priority: 0.4 },
    ...['/chinh-sach-bao-mat', '/dieu-khoan', '/tro-nang'].map((p) => ({
      url: absUrl(p),
      changeFrequency: 'yearly' as const,
      priority: 0.2,
    })),
  ];
}
