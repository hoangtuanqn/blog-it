import { sitemapItems, topicEntries, topicOf, xmlResponse } from '@/lib/interviewSitemap';
import { absUrl } from '@/lib/seo';

export const revalidate = 3600;

export async function GET(_request: Request, { params }: { params: Promise<{ topic: string }> }) {
  const { topic } = await params;
  const entries =
    topic === 'pages'
      ? ['/phong-van', '/phong-van/bang-gia', '/phong-van/phong-van-thu'].map((path) => ({
          url: absUrl(path),
          lastModified: '',
        }))
      : topicEntries((await sitemapItems()).filter((item) => topicOf(item) === topic));
  if (!entries.length) return new Response(null, { status: 404 });
  const urls = entries.map(
    ({ url, lastModified }) => `<url><loc>${url}</loc>${lastModified && `<lastmod>${lastModified}</lastmod>`}</url>`,
  );
  return xmlResponse(`<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join('')}</urlset>`);
}
