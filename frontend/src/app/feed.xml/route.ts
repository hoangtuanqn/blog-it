import { getPosts } from '@/lib/api';
import { categoryLabel } from '@/lib/format';
import { PAGE_SIZE } from '@/config/constants';
import { FEED_DESC, SITE_LANG, SITE_NAME } from '@/config/site';
import { absUrl } from '@/lib/seo';

export const dynamic = 'force-dynamic';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export async function GET() {
  const { items } = await getPosts({ limit: PAGE_SIZE.feed });
  const rows = items
    .map(
      (p) =>
        `<item><title>${esc(p.title)}</title><link>${absUrl(`/${p.slug}`)}</link><guid>${absUrl(`/${p.slug}`)}</guid><pubDate>${new Date(p.created_at).toUTCString()}</pubDate><category>${esc(categoryLabel(p.category))}</category><description>${esc(p.lede || p.meta_description)}</description></item>`,
    )
    .join('\n    ');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
    <title>${SITE_NAME}</title><link>${absUrl('/')}</link><description>${FEED_DESC}</description><language>${SITE_LANG}</language>
    ${rows}
</channel></rss>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
