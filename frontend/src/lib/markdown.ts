import { Marked, type Token, type Tokens } from 'marked';
import { TOC_SPLIT_AFTER_HEADINGS } from '@/config/constants';
import { publicPath } from './format';
import { esc, highlight, LANG } from './highlight';

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/đ/g, 'd')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const SAFE_URL = /^(https?:|mailto:|\/|#)/i;

const CALLOUTS: Record<string, { variant: string; label: string }> = {
  NOTE: { variant: 'info', label: 'Lưu ý' },
  TIP: { variant: 'tip', label: 'Mẹo' },
  WARNING: { variant: 'warning', label: 'Cảnh báo' },
  CAUTION: { variant: 'danger', label: 'Nguy hiểm' },
};
const CALLOUT_MARKER = /^\[!(NOTE|TIP|WARNING|CAUTION)\]\s*/i;

const md = new Marked({
  renderer: {
    // nội dung từ DB: không cho HTML thô lọt qua
    html: ({ text }) => esc(text),
    // `> [!TIP]` là khối nhấn; blockquote thường là câu chốt ý
    blockquote({ tokens }) {
      const first = tokens[0];
      const lead = first?.type === 'paragraph' ? (first as Tokens.Paragraph).tokens[0] : undefined;
      const kind = lead?.type === 'text' ? CALLOUT_MARKER.exec((lead as Tokens.Text).text)?.[1] : undefined;
      if (!kind) return `<blockquote>${this.parser.parse(tokens)}</blockquote>`;
      (lead as Tokens.Text).text = (lead as Tokens.Text).text.replace(CALLOUT_MARKER, '');
      const { variant, label } = CALLOUTS[kind.toUpperCase()];
      return `<aside class="callout" data-variant="${variant}" data-label="${label}">${this.parser.parse(tokens)}</aside>\n`;
    },
    link({ href, tokens }) {
      const safe = SAFE_URL.test(href) ? href : '#';
      const ext = /^https?:/i.test(safe);
      return `<a href="${esc(safe)}"${ext ? ' target="_blank" rel="noopener noreferrer"' : ''}>${this.parser.parseInline(tokens)}</a>`;
    },
    image: ({ href, text }) =>
      `<img src="${esc(publicPath(href))}" alt="${esc(text)}" loading="lazy" class="w-full h-auto rounded-xl border border-line">`,
  },
});

function codeFig(t: Tokens.Code, hidden = false, idx?: number) {
  const lang = (t.lang ?? '').trim();
  return (
    `<figure class="code"${idx !== undefined ? ` data-panel="${idx}"` : ''}${hidden ? ' hidden' : ''}>` +
    `<div class="flex items-center justify-between border-b border-line px-4 py-2 text-xs font-mono text-muted"><span>${esc(LANG[lang] ?? (lang || 'code'))}</span>` +
    `<button type="button" data-copy class="rounded px-2 py-1 hover:bg-line hover:text-fg transition">Sao chép</button></div>` +
    `<pre><code>${highlight(lang, t.text)}</code></pre></figure>`
  );
}

function codeGroup(blocks: Tokens.Code[]) {
  if (blocks.length === 1) return codeFig(blocks[0]);
  const name = (b: Tokens.Code) => esc(LANG[b.lang ?? ''] ?? (b.lang || 'code'));
  const tabs = blocks
    .map((b, i) => `<button type="button" class="tab-btn" aria-selected="${i === 0}">${name(b)}</button>`)
    .join('');
  const panels = blocks.map((b, i) => codeFig(b, i > 0, i)).join('');
  return `<div data-tabs class="not-prose"><div class="mb-2 flex flex-wrap gap-2" role="tablist">${tabs}</div>${panels}</div>`;
}

export type RenderedPost = { before: string; after: string; toc: { id: string; text: string }[]; hasSplit: boolean };

const isCodeToken = (t: Token): t is Tokens.Code => t.type === 'code';
const isSubheading = (t: Token): t is Tokens.Heading => t.type === 'heading' && (t as Tokens.Heading).depth === 2;

function standaloneImageOf(t: Token): Tokens.Image | null {
  if (t.type !== 'paragraph') return null;
  const { tokens } = t as Tokens.Paragraph;
  return tokens.length === 1 && tokens[0].type === 'image' ? (tokens[0] as Tokens.Image) : null;
}

function collectConsecutiveCode(tokens: Token[], start: number) {
  const blocks = [tokens[start] as Tokens.Code];
  let end = start + 1;
  while (end < tokens.length && (tokens[end].type === 'space' || isCodeToken(tokens[end]))) {
    if (isCodeToken(tokens[end])) blocks.push(tokens[end] as Tokens.Code);
    end++;
  }
  return { blocks, lastIndex: end - 1 };
}

function renderHeading(heading: Tokens.Heading, id: string) {
  return `<h2 id="${id}"><a href="#${id}" class="anchor" aria-label="Liên kết tới mục này">#</a>${md.parseInline(heading.text)}</h2>`;
}

function renderFigure(img: Tokens.Image) {
  const caption = img.title
    ? `<figcaption class="mt-2 text-center text-xs text-muted">${md.parseInline(img.title)}</figcaption>`
    : '';
  return `<figure class="not-prose"><img src="${esc(publicPath(img.href))}" alt="${esc(img.text)}" loading="lazy" class="w-full h-auto rounded-xl border border-line">${caption}</figure>`;
}

export function renderMarkdown(src: string): RenderedPost {
  const tokens = md.lexer(src);
  const html: string[] = [];
  const toc: RenderedPost['toc'] = [];
  let splitAt = -1;

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    const image = standaloneImageOf(token);
    if (token.type === 'space') continue;
    if (isCodeToken(token)) {
      const { blocks, lastIndex } = collectConsecutiveCode(tokens, i);
      i = lastIndex;
      html.push(codeGroup(blocks));
    } else if (isSubheading(token)) {
      const id = slugify(token.text);
      toc.push({ id, text: token.text });
      if (toc.length === TOC_SPLIT_AFTER_HEADINGS) splitAt = html.length;
      html.push(renderHeading(token, id));
    } else if (image) {
      html.push(renderFigure(image));
    } else {
      html.push(md.parser([token]));
    }
  }

  const hasSplit = splitAt >= 0;
  return {
    before: html.slice(0, hasSplit ? splitAt : html.length).join('\n'),
    after: hasSplit ? html.slice(splitAt).join('\n') : '',
    toc,
    hasSplit,
  };
}
