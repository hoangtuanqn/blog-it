#!/usr/bin/env node
import fs from 'node:fs';

type Level = 'PASS' | 'WARN' | 'FAIL' | 'INFO';
export interface Result {
  level: Level;
  id: string;
  msg: string;
}

const words = (s: string) => (s.trim() ? s.trim().split(/\s+/).length : 0);
export const slugify = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
const plain = (s: string) =>
  s
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*`_>]/g, '');

export function check(raw: string, { keyword = '', slug = '' }: { keyword?: string; slug?: string } = {}): Result[] {
  const out: Result[] = [];
  const add = (level: Level, id: string, msg: string) => out.push({ level, id, msg });
  const text = raw.replace(/\r\n/g, '\n');
  const h1 = (text.match(/^# (.+)$/m) || [])[1];
  const meta = (text.match(/^\*\*Meta description:\*\* (.+)$/m) || [])[1];
  if (!h1) add('FAIL', 'title', 'missing H1 (title)');
  if (!meta) add('FAIL', 'meta', 'missing **Meta description:** line');
  const body = text.replace(/^# .+\n+/, '').replace(/^\*\*Meta description:\*\*.+\n+/m, '');
  const noCode = body.replace(/```[\s\S]*?```/g, '');

  const parts = noCode.split(/^## /m);
  const lead = parts[0];
  const sections = parts
    .slice(1)
    .map((p) => ({ title: p.split('\n')[0].trim(), text: p.split('\n').slice(1).join('\n') }));
  const sec = (name: string) => sections.find((s) => s.title.toLowerCase().startsWith(name));
  const tail = ['kết luận', 'đọc thêm', 'nguồn tham khảo'];

  if (h1) {
    const n = [...h1].length;
    add(
      n <= 75 ? 'PASS' : n <= 80 ? 'WARN' : 'FAIL',
      'title-length',
      `title ${n} chars (target <= 75, max 80; keyword and main idea within the first 65)`,
    );
  }
  if (meta) {
    const n = [...meta].length;
    add(n >= 120 && n <= 160 ? 'PASS' : 'FAIL', 'meta-length', `meta description ${n} chars (target 120-160)`);
    const inside = meta.match(/bài này|bài viết|đọc xong|để đỏ/i);
    add(
      inside ? 'FAIL' : 'PASS',
      'meta-plain',
      inside ? `description says "${inside[0]}"` : 'description has no filler or insider wording',
    );
    const jargon = meta.match(/\b(PKCE|OIDC|SLA|idempotency|nonce|certbot|token|data race|queue|worker|handshake)\b/i);
    if (jargon) add('WARN', 'meta-jargon', `explain or drop "${jargon[0]}": readers have not read the post yet`);
  }

  if (keyword) {
    const k = keyword.toLowerCase();
    const has = (s: string) => s.toLowerCase().includes(k);
    if (h1) {
      const at = h1.toLowerCase().indexOf(k);
      const early = at >= 0 && at + k.length <= 65;
      add(
        early ? 'PASS' : at >= 0 ? 'WARN' : 'FAIL',
        'kw-title',
        `keyword "${keyword}" ${early ? 'is in the first 65 characters of the title' : at >= 0 ? 'is in the title but after the first 65 characters' : 'is missing from the title'}`,
      );
    }
    const first100 = plain(lead).split(/\s+/).slice(0, 100).join(' ');
    add(
      has(first100) ? 'PASS' : 'FAIL',
      'kw-lead',
      `keyword ${has(first100) ? 'appears' : 'does not appear'} in the first 100 words`,
    );
    add(sections.some((s) => has(s.title)) ? 'PASS' : 'WARN', 'kw-h2', 'keyword in at least one H2');
    if (meta) add(has(meta) ? 'PASS' : 'WARN', 'kw-meta', 'keyword in meta description');
    if (slug)
      add(
        slug.includes(slugify(keyword)) ? 'PASS' : 'WARN',
        'kw-slug',
        `slug "${slug}" ${slug.includes(slugify(keyword)) ? 'contains' : 'does not contain'} the keyword`,
      );
  }

  const paras = plain(lead)
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter((p) => p && !p.startsWith('Hình'));
  const rawParas = lead
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (rawParas[0] && /Bài viết này (của [^,]+? )?(sẽ )?giúp bạn/i.test(rawParas[0]))
    add(
      'FAIL',
      'opening-announce',
      "opening is a 'this article will help you' announcement; open with a situation, then the definition",
    );
  add(
    rawParas.slice(0, 3).some((p) => /\*\*[^*]{2,90} là\*\*/.test(p)) ? 'PASS' : 'WARN',
    'opening-definition',
    "a '**X là** ...' definition sentence within the first 3 paragraphs",
  );

  const kl = sec('kết luận');
  add(kl ? 'PASS' : 'FAIL', 'has-conclusion', 'has ## Kết luận');
  add(sec('nguồn tham khảo') ? 'PASS' : 'FAIL', 'has-sources', 'has ## Nguồn tham khảo');
  if (kl) {
    const n = words(plain(kl.text).replace(/[#\-]/g, ' '));
    add(n >= 120 && n <= 200 ? 'PASS' : 'WARN', 'conclusion-length', `Kết luận ${n} words (target 120-200)`);
    add(/cần nhớ/i.test(kl.text) ? 'PASS' : 'WARN', 'conclusion-bullets', "Kết luận has a 'Cần nhớ' bullet list");
  }

  if (h1 && /là gì/i.test(h1))
    add(
      sec('câu hỏi thường gặp') ? 'PASS' : 'WARN',
      'has-faq',
      "concept post has ## Câu hỏi thường gặp (3-5 '**Câu hỏi?** đáp án' pairs)",
    );

  const imgLines = body.split('\n').filter((l) => l.startsWith('!['));
  const caps: number[] = [];
  for (const l of imgLines) {
    if ((l.match(/"/g) || []).length !== 2 && /"/.test(l))
      add('FAIL', 'caption-quotes', `image line has stray double quotes (use curly quotes): ${l.slice(0, 70)}`);
    if (/^!\[\]/.test(l)) add('FAIL', 'alt-empty', `image without alt: ${l.slice(0, 70)}`);
    const c = l.match(/"Hình (\d+)\./);
    if (c) caps.push(+c[1]);
    else add('WARN', 'caption-missing', `image without a 'Hình n.' caption: ${l.slice(0, 70)}`);
  }
  if (caps.length)
    add(
      caps.every((n, i) => n === i + 1) ? 'PASS' : 'FAIL',
      'figure-order',
      `figure captions ${caps.join(',')} must run 1..n in order`,
    );
  const refs = [...new Set([...noCode.replace(/^!\[.*$/gm, '').matchAll(/Hình (\d+)/g)].map((m) => +m[1]))].filter(
    (n) => !caps.includes(n),
  );
  if (refs.length) add('FAIL', 'figure-ref', `text refers to Hình ${refs.join(', ')} but no such caption exists`);
  if (imgLines.length >= 4 && !imgLines.some((l) => /Ảnh: .*(CC|giấy phép|license)/i.test(l)))
    add(
      'WARN',
      'licensed-image',
      'no licensed third-party image (owner wants a mix of own drawings and licensed images)',
    );
  const bare = sections
    .filter(
      (s) =>
        !tail.some((t) => s.title.toLowerCase().startsWith(t)) && !/\!\[/.test(s.text) && words(plain(s.text)) >= 200,
    )
    .map((s) => s.title);
  if (bare.length) add('WARN', 'h2-without-figure', `text-heavy H2 without a figure: ${bare.join(' | ')}`);

  const bannedRe =
    /chưa chạy thử|không phải số đo|\[CẦN|hy vọng bài viết|trong thế giới công nghệ ngày nay|cách mạng hóa|đột phá|(?<!\p{L})siêu(?!\p{L})/iu;
  const superlativeRe = /không thể bỏ qua|tốt nhất|ổn hơn hẳn|số 1\b/i;
  const banned = noCode.match(bannedRe);
  add(banned ? 'FAIL' : 'PASS', 'banned-phrases', banned ? `banned phrase: "${banned[0]}"` : 'no banned phrases');
  add(/\p{Extended_Pictographic}/u.test(noCode) ? 'FAIL' : 'PASS', 'emoji', 'no emoji');
  const sup = noCode.match(superlativeRe);
  if (sup) add('WARN', 'unsourced-superlative', `absolute claim needs data or removal: "${sup[0]}"`);
  // Only a warning: a post that rebuts or quotes a clickbait phrase may need it in the title.
  const headline = [h1, meta].filter(Boolean).join('\n');
  const bait =
    headline.match(bannedRe) ||
    headline.match(superlativeRe) ||
    headline.match(/gây sốc|khiến bạn sốc|không thể tin|bạn sẽ không tin|99% (người )?không biết/iu) ||
    headline.match(/\p{Extended_Pictographic}/u);
  add(
    bait ? 'WARN' : 'PASS',
    'headline-clickbait',
    bait ? `title or description says "${bait[0]}": keep it only if the post proves it` : 'no clickbait wording',
  );
  const proseOnly = sections
    .filter((s) => !tail.slice(1).some((t) => s.title.toLowerCase().startsWith(t)))
    .map((s) => s.text)
    .concat(lead)
    .join('\n');
  // Quoted sources, code and URLs are not our prose, so they do not count towards sentence length.
  const ownProse = proseOnly
    .replace(/(?:^>.*(?:\n|$))+/gm, (block) => (/^>\s*\[!/.test(block) ? block.replace(/\[!\w+\]/, '') : '\n'))
    .replace(/`[^`\n]*`/g, '')
    .split('\n')
    .filter((l) => !/^\s*([-|!]|\d+\.)/.test(l))
    .join('\n');
  const sentences = plain(ownProse)
    .replace(/https?:\/\/\S*[^\s.,;:!?)]/g, '')
    .replace(/"[^"\n]*"|“[^”\n]*”/g, '')
    .split(/\n\s*\n/)
    .flatMap((p) => p.replace(/\n/g, ' ').split(/(?<=[.!?])\s+/));
  const long = sentences.filter((s) => words(s) > 30);
  add(
    long.length === 0 ? 'PASS' : 'WARN',
    'long-sentences',
    `${long.length} sentences over 30 words${
      long.length
        ? ': ' +
          long
            .slice(0, 3)
            .map((s) => `"${s.slice(0, 50)}…" (${words(s)})`)
            .join('; ')
        : ''
    }`,
  );

  const srcSec = sec('nguồn tham khảo');
  const proseLinks = sections
    .filter((s) => !tail.slice(1).some((t) => s.title.toLowerCase().startsWith(t)))
    .map((s) => s.text)
    .concat(lead)
    .join('\n')
    .replace(/^!\[.*$/gm, '');
  const bareUrl = proseLinks.match(/(?<!\]\()https?:\/\/\S+/);
  add(
    bareUrl ? 'WARN' : 'PASS',
    'bare-url',
    bareUrl ? `bare URL in prose, use [name](url): ${bareUrl[0].slice(0, 60)}` : 'no bare URLs in prose',
  );
  if (srcSec)
    add(/^- (?!\[)/m.test(srcSec.text) ? 'WARN' : 'PASS', 'sources-links', 'every source line is a named hyperlink');
  add(
    /\]\(\/[a-z0-9-]+\)/.test(proseLinks) ? 'PASS' : 'WARN',
    'internal-link',
    'at least one internal link in the body (outside Đọc thêm)',
  );

  for (const m of body.matchAll(/```(\w*)\n([\s\S]*?)```/g)) {
    const n = m[2].replace(/\n$/, '').split('\n').length;
    if (n > 25) add('WARN', 'code-length', `code block of ${n} lines (max 25)`);
    if (!m[1]) add('WARN', 'code-lang', 'code fence without a language');
  }

  const total = words(plain(noCode));
  add('INFO', 'size', `${total} words in prose, about ${Math.max(1, Math.round(total / 220))} min read`);
  return out;
}

// Only 404/410 is proof of a dead link; other statuses are often bot blocking.
export async function checkLinks(raw: string, get: typeof fetch = fetch): Promise<Result[]> {
  const urls = [...new Set([...raw.matchAll(/\]\((https?:\/\/[^)\s]+)/g)].map((m) => m[1]))];
  const bad = await Promise.all(
    urls.map(async (url): Promise<Result | null> => {
      try {
        const res = await get(url, {
          headers: { 'user-agent': 'Mozilla/5.0 link-check' },
          signal: AbortSignal.timeout(20000),
        });
        if (res.ok) return null;
        const level = res.status === 404 || res.status === 410 ? 'FAIL' : 'WARN';
        return { level, id: 'link', msg: `${res.status} ${url}` };
      } catch (e) {
        return { level: 'WARN', id: 'link', msg: `no answer (${(e as Error).name}) ${url}` };
      }
    }),
  );
  const found = bad.filter((r) => r !== null);
  return found.length ? found : [{ level: 'PASS', id: 'link', msg: `${urls.length} external links answer` }];
}

if (import.meta.main) {
  const a = process.argv.slice(2);
  const file = a.find(
    (x: string) => !x.startsWith('--') && a[a.indexOf(x) - 1] !== '--keyword' && a[a.indexOf(x) - 1] !== '--slug',
  );
  const opt = (n: string) => (a.includes(n) ? a[a.indexOf(n) + 1] : '');
  if (!file) {
    console.error('Usage: node check-post.js <draft.md> [--keyword "..."] [--slug ...] [--links]');
    process.exit(2);
  }
  const raw = fs.readFileSync(file, 'utf8');
  const res = check(raw, { keyword: opt('--keyword'), slug: opt('--slug') });
  if (a.includes('--links')) res.push(...(await checkLinks(raw)));
  for (const r of res) console.log(`[${r.level}] ${r.id}: ${r.msg}`);
  const c = (l: Level) => res.filter((r) => r.level === l).length;
  console.log(`\n${c('PASS')} pass, ${c('WARN')} warn, ${c('FAIL')} fail`);
  process.exit(c('FAIL') ? 1 : 0);
}
