import { getCategories, getPosts } from '@/lib/api';
import { categoryHref, categoryLabel } from '@/lib/format';
import { PAGE_SIZE, REVALIDATE_SECONDS } from '@/config/constants';
import { AUTHOR, LLMS_NOTE, SITE_DESC, SITE_NAME } from '@/config/site';
import { absUrl } from '@/lib/seo';

export const revalidate = 3600; // Next đọc literal tĩnh, không dùng được hằng số

export async function GET() {
  const [{ items }, categories] = await Promise.all([
    getPosts({ limit: PAGE_SIZE.sitemap }, REVALIDATE_SECONDS),
    getCategories(REVALIDATE_SECONDS),
  ]);
  const body = `# ${SITE_NAME}

> ${SITE_DESC} ${LLMS_NOTE}

## Bài viết

${items.map((p) => `- [${p.title}](${absUrl(`/${p.slug}`)}): ${p.meta_description}`).join('\n')}

## Chuyên mục

${categories.map((c) => `- [${categoryLabel(c.name)}](${absUrl(categoryHref(c.name))}): ${c.count} bài viết`).join('\n')}

## Khác

- [Về tác giả](${absUrl('/about')}): ${AUTHOR.name}, ${AUTHOR.jobTitle}, Founder ${AUTHOR.org}
- [RSS feed](${absUrl('/feed.xml')})
- [Sitemap](${absUrl('/sitemap.xml')})
- [Đăng nhập cho agent (OAuth)](${absUrl('/auth.md')})
- [MCP server (chỉ đọc)](${absUrl('/mcp')}): server card tại ${absUrl('/.well-known/mcp/server-card.json')}
- [Toàn bộ nội dung dạng markdown](${absUrl('/llms-full.txt')})
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
