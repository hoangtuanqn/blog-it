import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { getAgentSaved, getPost, getPosts, getTags } from '@/lib/api';
import { MCP } from '@/config/constants';
import { absUrl } from '@/lib/seo';

const asText = (value: unknown) => ({
  content: [{ type: 'text' as const, text: typeof value === 'string' ? value : JSON.stringify(value) }],
});

export function createMcpServer(token?: string) {
  const server = new McpServer({ name: MCP.name, version: MCP.version });

  server.registerTool(
    'search_posts',
    {
      description: 'Search published blog posts by keyword, category or tag. Returns title, slug, summary and URL.',
      inputSchema: {
        query: z.string().max(200).optional(),
        category: z.string().max(100).optional(),
        tag: z.string().max(100).optional(),
        limit: z.number().int().min(1).max(MCP.maxLimit).default(MCP.defaultLimit),
        offset: z.number().int().min(0).default(0),
      },
      annotations: { readOnlyHint: true },
    },
    async ({ query, category, tag, limit, offset }) => {
      const { items, total } = await getPosts({ q: query, category, tag, limit, offset });
      const posts = items.map((p) => ({
        slug: p.slug,
        title: p.title,
        summary: p.meta_description,
        category: p.category,
        tags: p.tags,
        url: absUrl(`/${p.slug}`),
      }));
      return asText({ total, posts });
    },
  );

  server.registerTool(
    'get_post',
    {
      description: 'Get the full markdown content of one blog post by slug.',
      inputSchema: { slug: z.string().min(1).max(200) },
      annotations: { readOnlyHint: true },
    },
    async ({ slug }) => {
      const post = await getPost(slug).catch(() => null);
      if (!post?.content_md) return { ...asText(`Post not found: ${slug}`), isError: true };
      return asText(`# ${post.title}\n\n${post.content_md}`);
    },
  );

  server.registerTool(
    'list_tags',
    { description: 'List all blog tags with post counts.', inputSchema: {}, annotations: { readOnlyHint: true } },
    async () => asText(await getTags()),
  );

  server.registerTool(
    'my_saved_posts',
    {
      description:
        'List the posts the signed-in reader saved. Requires an OAuth access token with scope saved:read (see https://tuanitz.com/auth.md).',
      inputSchema: {},
      annotations: { readOnlyHint: true },
    },
    async () => {
      if (!token) return { ...asText('Authentication required'), isError: true };
      const { status, posts } = await getAgentSaved(token);
      if (status !== 200) return { ...asText('Authentication failed'), isError: true };
      return asText(
        posts.map((p) => ({ slug: p.slug, title: p.title, summary: p.meta_description, url: absUrl(`/${p.slug}`) })),
      );
    },
  );

  return server;
}
