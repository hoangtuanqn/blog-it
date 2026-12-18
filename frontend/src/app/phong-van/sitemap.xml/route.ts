import { sitemapItems, topicOf, xmlResponse } from '@/lib/interviewSitemap';
import { absUrl } from '@/lib/seo';

export const revalidate = 3600;

// mỗi chủ đề một sitemap, để Search Console cho biết nhóm nào chưa được lập chỉ mục
export async function GET() {
  const topics = [...new Set((await sitemapItems()).map(topicOf))];
  const entries = ['pages', ...topics].map(
    (name) => `<sitemap><loc>${absUrl(`/phong-van/sitemaps/${name}`)}</loc></sitemap>`,
  );
  return xmlResponse(
    `<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries.join('')}</sitemapindex>`,
  );
}
