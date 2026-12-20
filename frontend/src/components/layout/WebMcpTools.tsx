'use client';

import { useEffect } from 'react';
import { fetchPost, fetchTags, findPosts, searchPosts } from '@/api-requests/posts';
import { MCP } from '@/config/constants';
import { absUrl } from '@/lib/seo';

type Tool = {
  name: string;
  description: string;
  inputSchema: object;
  execute: (input: Record<string, string | number | undefined>) => Promise<unknown>;
};
type ModelContext = { registerTool: (tool: Tool, options?: { signal: AbortSignal }) => Promise<unknown> };

const text = (value: unknown) => ({
  content: [{ type: 'text', text: typeof value === 'string' ? value : JSON.stringify(value) }],
});

const TOOLS: Tool[] = [
  {
    name: 'search_posts',
    description: 'Search published blog posts by keyword, category or tag.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string' },
        category: { type: 'string' },
        tag: { type: 'string' },
        limit: { type: 'integer', minimum: 1, maximum: MCP.maxLimit },
      },
    },
    execute: async ({ query, category, tag, limit }) => {
      const { items, total } = await searchPosts({
        q: query as string | undefined,
        category: category as string | undefined,
        tag: tag as string | undefined,
        limit: Math.min(Number(limit ?? MCP.defaultLimit), MCP.maxLimit),
      });
      return text({
        total,
        posts: items.map((p) => ({
          slug: p.slug,
          title: p.title,
          summary: p.meta_description,
          url: absUrl(`/${p.slug}`),
        })),
      });
    },
  },
  {
    name: 'find_posts_for_problem',
    description: 'Find blog posts that help with a problem or need described in Vietnamese or English.',
    inputSchema: { type: 'object', properties: { problem: { type: 'string' } }, required: ['problem'] },
    execute: async ({ problem }) => {
      const { items } = await findPosts(String(problem), 'retrieve');
      return text(
        items.map((p) => ({ slug: p.slug, title: p.title, summary: p.meta_description, url: absUrl(`/${p.slug}`) })),
      );
    },
  },
  {
    name: 'get_post',
    description: 'Get the full markdown content of one blog post by slug.',
    inputSchema: { type: 'object', properties: { slug: { type: 'string' } }, required: ['slug'] },
    execute: async ({ slug }) => {
      const post = await fetchPost(String(slug));
      return text(`# ${post.title}\n\n${post.content_md ?? ''}`);
    },
  },
  {
    name: 'list_tags',
    description: 'List all blog tags with post counts.',
    inputSchema: { type: 'object', properties: {} },
    execute: async () => text(await fetchTags()),
  },
];

export function WebMcpTools() {
  useEffect(() => {
    const context: ModelContext | undefined =
      (document as unknown as { modelContext?: ModelContext }).modelContext ??
      (navigator as unknown as { modelContext?: ModelContext }).modelContext;
    if (!context) return;

    const controller = new AbortController();
    for (const tool of TOOLS) {
      context.registerTool(tool, { signal: controller.signal }).catch(() => undefined);
    }
    return () => controller.abort();
  }, []);

  return null;
}
