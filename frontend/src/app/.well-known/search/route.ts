import { getPosts } from '@/lib/api';
import { AGENT_SEARCH } from '@/config/constants';
import { isRateLimited } from '@/lib/rateLimit';
import { absUrl } from '@/lib/seo';

export const dynamic = 'force-dynamic';

const markdown = (body: string, status = 200, headers: Record<string, string> = {}) =>
  new Response(body, { status, headers: { 'Content-Type': 'text/markdown; charset=utf-8', ...headers } });

export async function GET(req: Request) {
  const ip = req.headers.get('x-real-ip') ?? 'unknown';
  if (isRateLimited(`search:${ip}`, AGENT_SEARCH.rateLimit, 5000)) {
    return markdown('# Too many requests\n\nRetry in a minute.', 429, { 'Retry-After': '60' });
  }

  const query = new URL(req.url).searchParams.get('q')?.trim() ?? '';
  if (!query || query.length > AGENT_SEARCH.maxQueryLength) {
    return markdown(`# Invalid query\n\nPass \`?q=\` with 1 to ${AGENT_SEARCH.maxQueryLength} characters.`, 400);
  }

  const found = await getPosts({ q: query, limit: AGENT_SEARCH.maxResults }).catch(() => null);
  if (!found) return markdown('# Search unavailable\n\nRetry in a minute.', 503, { 'Retry-After': '60' });
  const { items, total } = found;
  const lines = items.map((p, i) => `${i + 1}. [${p.title}](${absUrl(`/${p.slug}`)}): ${p.meta_description}`);
  const body = lines.length
    ? `# Search results for: "${query}"\n\n${total} matching posts, showing ${lines.length}.\n\n${lines.join('\n')}\n`
    : `# Search results for: "${query}"\n\nNo results. Browse ${absUrl('/llms.txt')} for the full list.\n`;
  return markdown(body);
}
