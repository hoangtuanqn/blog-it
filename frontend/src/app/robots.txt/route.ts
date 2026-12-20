import { absUrl } from '@/lib/seo';

const DISALLOW = ['/saved', '/api', '/tai-khoan', '/danh-cho-ban', '/admin'];

export function GET() {
  const body = [
    'User-agent: *',
    'Allow: /',
    ...DISALLOW.map((path) => `Disallow: ${path}`),
    'Content-Signal: ai-train=no, search=yes, ai-input=yes',
    '',
    // training crawlers only; search bots keep following the * group
    'User-agent: GPTBot',
    'User-agent: ClaudeBot',
    'Disallow: /',
    '',
    `Sitemap: ${absUrl('/sitemap.xml')}`,
    `Sitemap: ${absUrl('/phong-van/sitemap.xml')}`,
    '',
  ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
