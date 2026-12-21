import { absUrl } from '@/lib/seo';

const DISALLOW = ['/saved', '/api', '/tai-khoan', '/danh-cho-ban', '/admin'];

const AI_BOTS = [
  'ClaudeBot',
  'Claude-User',
  'Claude-SearchBot',
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'PerplexityBot',
  'Perplexity-User',
];

const AI_CRAWL_DELAY_SECONDS = 10;

// A bot with its own group ignores the `*` group, so Disallow is repeated in both.
const disallowLines = DISALLOW.map((path) => `Disallow: ${path}`);

export function GET() {
  const body = [
    'User-agent: *',
    ...disallowLines,
    'Content-Signal: search=yes, ai-input=yes, ai-train=yes',
    '',
    ...AI_BOTS.map((bot) => `User-agent: ${bot}`),
    `Crawl-delay: ${AI_CRAWL_DELAY_SECONDS}`,
    ...disallowLines,
    '',
    `Sitemap: ${absUrl('/sitemap.xml')}`,
    `Sitemap: ${absUrl('/phong-van/sitemap.xml')}`,
    '',
  ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
