import { getPost } from '@/lib/api';
import { agentFrontMatter } from '@/lib/agentSearch';

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPost(slug).catch(() => null);
  if (!post?.content_md) return new Response('Not found', { status: 404 });
  const body = `${agentFrontMatter()}# ${post.title}\n\n${post.content_md}\n`;
  return new Response(body, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'x-markdown-tokens': String(Math.ceil(body.length / 4)),
    },
  });
}
