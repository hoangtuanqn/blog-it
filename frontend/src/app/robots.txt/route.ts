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
    '# tuanitz.com: everyone may read the blog; private pages and the API are off limits.',
    '# Content-Signal: search engines, AI answers and AI training are all allowed.',
    'User-agent: *',
    ...disallowLines,
    'Content-Signal: search=yes, ai-input=yes, ai-train=yes',
    '',
    '# AI crawlers: same rules, but please wait 10 seconds between two requests.',
    '# They have their own group, so the Disallow lines are repeated here.',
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
