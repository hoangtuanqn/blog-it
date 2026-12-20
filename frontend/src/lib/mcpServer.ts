import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { findPosts, getPost, getPosts, getTags } from '@/lib/api';
import type { Post } from '@/lib/types';
import { MCP } from '@/config/constants';
import { absUrl } from '@/lib/seo';

const asText = (value: unknown) => ({
  content: [{ type: 'text' as const, text: typeof value === 'string' ? value : JSON.stringify(value) }],
});

export function createMcpServer(saved?: Post[]) {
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
    'find_posts_for_problem',
    {
      description:
        'Find blog posts that help with a problem or need described in Vietnamese or English, without knowing the right keywords. Returns candidates ranked by relevance; judge yourself whether they fit.',
      inputSchema: { problem: z.string().min(3).max(200) },
      annotations: { readOnlyHint: true },
    },
    async ({ problem }) => {
      const found = await findPosts(problem).catch(() => null);
      if (!found) return { ...asText('Search by problem is unavailable, use search_posts'), isError: true };
      return asText(
        found.items.map((p) => ({
          slug: p.slug,
          title: p.title,
          summary: p.meta_description,
          url: absUrl(`/${p.slug}`),
        })),
      );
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
      if (!saved) return { ...asText('Authentication required'), isError: true };
      return asText(
        saved.map((p) => ({ slug: p.slug, title: p.title, summary: p.meta_description, url: absUrl(`/${p.slug}`) })),
      );
    },
  );

  return server;
}
