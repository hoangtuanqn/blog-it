import { getPost, getPosts } from "@/lib/api";
import { absUrl, SITE_NAME } from "@/lib/seo";

export const revalidate = 3600;

export async function GET() {
  const { items } = await getPosts({ limit: 1000 }, 3600);
  const full = (await Promise.all(items.map((p) => getPost(p.slug, 3600)))).filter((p) => p?.content_md);
  const body =
    `# ${SITE_NAME}\n\n` +
    full.map((p) => `---\n\nURL: ${absUrl(`/${p!.slug}`)}\nCập nhật: ${p!.updated_at}\n\n# ${p!.title}\n\n${p!.content_md}\n`).join("\n");
  return new Response(body, { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
}
