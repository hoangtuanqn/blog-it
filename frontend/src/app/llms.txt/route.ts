import { getCategories, getPosts } from "@/lib/api";
import { categoryHref, categoryLabel } from "@/lib/format";
import { absUrl, SITE_DESC, SITE_NAME } from "@/lib/seo";

export const revalidate = 3600;

export async function GET() {
  const [{ items }, categories] = await Promise.all([getPosts({ limit: 1000 }, 3600), getCategories(3600)]);
  const body = `# ${SITE_NAME}

> ${SITE_DESC} Nội dung viết bằng tiếng Việt, có dẫn nguồn.

## Bài viết

${items.map((p) => `- [${p.title}](${absUrl(`/${p.slug}`)}): ${p.meta_description}`).join("\n")}

## Chuyên mục

${categories.map((c) => `- [${categoryLabel(c.name)}](${absUrl(categoryHref(c.name))}): ${c.count} bài viết`).join("\n")}

## Khác

- [Về tác giả](${absUrl("/about")}): Tuấn, Software Engineer, Founder MST Software
- [RSS feed](${absUrl("/feed.xml")})
- [Sitemap](${absUrl("/sitemap.xml")})
- [Toàn bộ nội dung dạng markdown](${absUrl("/llms-full.txt")})
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
