import { xmlResponse } from '@/lib/interviewSitemap';
import { absUrl } from '@/lib/seo';
import { SITEMAPS } from '@/lib/sitemap';

export function GET() {
  const entries = Object.keys(SITEMAPS).map((name) => `<sitemap><loc>${absUrl(`/sitemaps/${name}`)}</loc></sitemap>`);
  return xmlResponse(
    `<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries.join('')}</sitemapindex>`,
  );
}
