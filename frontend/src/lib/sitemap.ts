import { itemHref } from '@/app/ai-templates/_components/ItemCard';
import { MIN_INDEXABLE, PAGE_SIZE } from '@/config/constants';
import { getCategories, getGlossary, getLibrarySlugs, getPosts, getRepoSlugs, getSeriesList } from './api';
import { categoryHref } from './format';
import { absUrl } from './seo';
import type { Post } from './types';

type Entry = { path: string; lastModified?: string };

// máy chủ trả tối đa 100 bài mỗi lần, nên phải lấy theo từng trang cho đủ
// không cache: bài vừa đăng phải có ngay, cache 1 giờ thì bot vẫn nhận bản cũ ở lượt đầu sau khi hết hạn
async function allPosts() {
  const first = await getPosts({ limit: PAGE_SIZE.sitemap });
  const items = [...first.items];
  while (items.length < first.total) {
    const next = await getPosts({ limit: PAGE_SIZE.sitemap, offset: items.length });
    if (!next.items.length) break;
    items.push(...next.items);
  }
  return items;
}

const latest = (posts: Post[]) =>
  posts.length ? new Date(Math.max(...posts.map((p) => +new Date(p.updated_at)))).toISOString() : undefined;

async function pageEntries(): Promise<Entry[]> {
  const [posts, categories, seriesList] = await Promise.all([allPosts(), getCategories(), getSeriesList()]);
  return [
    { path: '/', lastModified: latest(posts) },
    ...(seriesList.length > 0
      ? [
          { path: '/series' },
          ...seriesList.map((s) => ({
            path: `/series/${s.slug}`,
            lastModified: new Date(s.updated_at).toISOString(),
          })),
        ]
      : []),
    ...categories
      .filter((c) => c.count >= MIN_INDEXABLE.categoryPosts)
      .map((c) => ({
        path: categoryHref(c.name),
        lastModified: latest(posts.filter((p) => p.category.toLowerCase() === c.name.toLowerCase())),
      })),
    ...[
      '/topics',
      '/phong-van',
      '/kho-repo',
      '/kho-repo/tang-sao',
      '/kho-repo/tat-ca',
      '/ai-templates',
      '/thuat-ngu',
      '/about',
      '/chinh-sach-bao-mat',
      '/dieu-khoan',
      '/chinh-sach-gia',
      '/chinh-sach-thanh-toan',
      '/giai-quyet-khieu-nai',
      '/dieu-kien-cung-cap-dich-vu',
      '/hoan-tien-va-cham-dut-dich-vu',
      '/ho-tro',
      '/tro-nang',
    ].map((path) => ({ path })),
  ];
}

// Tách theo loại để Search Console cho biết nhóm nào ít được lập chỉ mục.
// Repo và template không có lastmod: DB chưa lưu ngày nội dung trang thật sự đổi.
export const SITEMAPS: Record<string, () => Promise<Entry[]>> = {
  'bai-viet': async () => (await allPosts()).map((p) => ({ path: `/${p.slug}`, lastModified: latest([p]) })),
  trang: pageEntries,
  'thuat-ngu': async () => (await getGlossary()).map(({ slug }) => ({ path: `/thuat-ngu/${slug}` })),
  'kho-repo': async () => (await getRepoSlugs()).map((slug) => ({ path: `/kho-repo/${slug}` })),
  'ai-templates': async () => (await getLibrarySlugs()).items.map((item) => ({ path: itemHref(item) })),
};

export function urlset(entries: Entry[]) {
  const urls = entries.map(({ path, lastModified }) => {
    const loc = absUrl(path).replace(/&/g, '&amp;');
    return `<url><loc>${loc}</loc>${lastModified ? `<lastmod>${lastModified}</lastmod>` : ''}</url>`;
  });
  return `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join('')}</urlset>`;
}
