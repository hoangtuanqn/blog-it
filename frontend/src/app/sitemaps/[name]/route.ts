import { xmlResponse } from '@/lib/interviewSitemap';
import { SITEMAPS, urlset } from '@/lib/sitemap';

export const revalidate = 3600;

export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  if (!Object.hasOwn(SITEMAPS, name)) return new Response(null, { status: 404 });
  return xmlResponse(urlset(await SITEMAPS[name]()));
}
