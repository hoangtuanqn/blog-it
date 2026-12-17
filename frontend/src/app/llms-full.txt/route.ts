import { getPost, getPosts } from '@/lib/api';
import { PAGE_SIZE, REVALIDATE_SECONDS } from '@/config/constants';
import { SITE_NAME } from '@/config/site';
import { absUrl } from '@/lib/seo';

export const revalidate = 3600;

export async function GET() {
  const { items } = await getPosts({ limit: PAGE_SIZE.sitemap }, REVALIDATE_SECONDS);
  const full = (await Promise.all(items.map((p) => getPost(p.slug, REVALIDATE_SECONDS)))).filter((p) => p?.content_md);
  const body =
    `# ${SITE_NAME}\n\n` +
    full
      .map(
        (p) =>
          `---\n\nURL: ${absUrl(`/${p!.slug}`)}\nCập nhật: ${p!.updated_at}\n\n# ${p!.title}\n\n${p!.content_md}\n`,
      )
      .join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
}
