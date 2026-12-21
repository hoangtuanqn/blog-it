import { codeHead } from './codeBlock';
import { Marked, Renderer, type TokenizerAndRendererExtension, type Token, type Tokens } from 'marked';
import { publicPath } from './format';
import { esc, highlight, LANG } from './highlight';
import type { GlossaryMap } from './types';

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
  SUMMARY: { variant: 'summary', label: 'Tóm tắt' },
  NOTE: { variant: 'info', label: 'Lưu ý' },
  TIP: { variant: 'tip', label: 'Mẹo' },
  WARNING: { variant: 'warning', label: 'Cảnh báo' },
  CAUTION: { variant: 'danger', label: 'Nguy hiểm' },
};
// link giới thiệu phải gắn sponsored theo hướng dẫn của Google về link liên kết
const AFFILIATE_URL = /^https?:\/\/[^?#]*\?(?:[^#]*&)?aff=/i;
const CALLOUT_MARKER = /^\[!(SUMMARY|NOTE|TIP|WARNING|CAUTION)\]\s*/i;

// cú pháp [[slug]] hoặc [[slug|chữ hiển thị]]; lần đầu trong bài là nút giải thích, các lần sau là link
const GLOSSARY_TOKEN = /^\[\[([a-z0-9]+(?:-[a-z0-9]+)*)(?:\|([^\]\n]+))?\]\]/;

const plainTerms = (s: string) => s.replace(/\[\[([a-z0-9-]+)(?:\|([^\]\n]+))?\]\]/g, (_, slug, text) => text ?? slug);

let glossary: { terms: GlossaryMap; seen: Set<string> } | null = null;

const withoutGlossary = <T>(fn: () => T): T => {
  const saved = glossary;
  glossary = null;
  try {
    return fn();
  } finally {
    glossary = saved;
  }
};

function renderTerm(slug: string, text: string) {
  const term = glossary?.terms[slug];
  if (!glossary || !term) return esc(text);
  if (glossary.seen.has(slug)) return `<a class="term-link" href="/thuat-ngu/${esc(slug)}">${esc(text)}</a>`;
  glossary.seen.add(slug);
  return `<button type="button" class="term" data-term="${esc(slug)}" data-term-name="${esc(term.term)}" data-short="${esc(term.short_desc)}" aria-expanded="false">${esc(text)}<sup class="term-badge" aria-hidden="true">?</sup></button>`;
}

const glossaryExtension: TokenizerAndRendererExtension = {
  name: 'glossary',
  level: 'inline',
  start: (src) => src.indexOf('[['),
  tokenizer(src) {
    const match = GLOSSARY_TOKEN.exec(src);
    if (!match) return undefined;
    const text = match[2] ?? match[1];
    return { type: 'glossary', raw: match[0], slug: match[1], text, inLink: this.lexer.state.inLink };
  },
  // trong link không được lồng nút hay link khác nên chỉ hiện chữ
  renderer: (token) => (token.inLink ? esc(token.text) : renderTerm(token.slug, token.text)),
};

const md = new Marked({
  extensions: [glossaryExtension],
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
      return `<aside class="callout" data-variant="${variant}"><strong class="callout-label">${label}</strong>${this.parser.parse(tokens)}</aside>\n`;
    },
    link({ href, tokens }) {
      const safe = SAFE_URL.test(href) ? href : '#';
      const ext = /^https?:/i.test(safe);
      const rel = AFFILIATE_URL.test(safe) ? 'sponsored nofollow noopener noreferrer' : 'noopener noreferrer';
      return `<a href="${esc(safe)}"${ext ? ` target="_blank" rel="${rel}"` : ''}>${this.parser.parseInline(tokens)}</a>`;
    },
    // vùng cuộn ngang phải nhận focus để cuộn được bằng bàn phím
    table(token) {
      return `<div class="table-wrap" role="region" aria-label="Bảng" tabindex="0">${Renderer.prototype.table.call(this, token)}</div>\n`;
    },
    image: ({ href, text }) =>
      `<img src="${esc(publicPath(href))}" alt="${esc(text)}" loading="lazy" class="w-full h-auto rounded-xl border border-line">`,
  },
});

function codeFig(t: Tokens.Code, hidden = false, idx?: number) {
  const lang = (t.lang ?? '').trim();
  return (
    `<figure class="code"${idx !== undefined ? ` data-panel="${idx}"` : ''}${hidden ? ' hidden' : ''}>` +
    codeHead(esc(LANG[lang] ?? (lang || 'code'))) +
    `<pre tabindex="0"><code>${highlight(lang, t.text)}</code></pre></figure>`
  );
}

function codeGroup(blocks: Tokens.Code[]) {
  if (blocks.length === 1) return codeFig(blocks[0]);
  const name = (b: Tokens.Code) => esc(LANG[b.lang ?? ''] ?? (b.lang || 'code'));
  const tabs = blocks
    .map((b, i) => `<button type="button" class="tab-btn" aria-pressed="${i === 0}">${name(b)}</button>`)
    .join('');
  const panels = blocks.map((b, i) => codeFig(b, i > 0, i)).join('');
  return `<div data-tabs class="not-prose code"><div class="code-head code-tabs" role="group" aria-label="Ngôn ngữ">${tabs}</div>${panels}</div>`;
}

/** Sections: HTML cắt ngay trước mỗi H2, để trang bài chèn quảng cáo giữa các mục. */
export type RenderedPost = { sections: string[]; toc: { id: string; text: string }[] };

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
  // ẩn khỏi trình đọc màn hình để tên tiêu đề không bị chen chữ; mục lục đã có link tới từng mục
  return `<h2 id="${id}"><a href="#${id}" class="anchor" aria-hidden="true" tabindex="-1"></a>${withoutGlossary(() => md.parseInline(heading.text))}</h2>`;
}

function renderFigure(img: Tokens.Image) {
  const caption = img.title
    ? `<figcaption class="mt-2 text-center text-xs text-muted">${withoutGlossary(() => md.parseInline(img.title ?? ''))}</figcaption>`
    : '';
  return `<figure class="not-prose"><img src="${esc(publicPath(img.href))}" alt="${esc(img.text)}" loading="lazy" class="w-full h-auto rounded-xl border border-line">${caption}</figure>`;
}

function uniqueId(base: string, used: Set<string>) {
  let id = base;
  for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
  used.add(id);
  return id;
}

export function renderMarkdown(src: string, terms?: GlossaryMap): RenderedPost {
  glossary = terms ? { terms, seen: new Set() } : null;
  try {
    return render(src);
  } finally {
    glossary = null;
  }
}

function render(src: string): RenderedPost {
  const tokens = md.lexer(src);
  const html: string[] = [];
  const toc: RenderedPost['toc'] = [];
  const starts = [0];
  const usedIds = new Set<string>();

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    const image = standaloneImageOf(token);
    if (token.type === 'space') continue;
    if (isCodeToken(token)) {
      const { blocks, lastIndex } = collectConsecutiveCode(tokens, i);
      i = lastIndex;
      html.push(codeGroup(blocks));
    } else if (isSubheading(token)) {
      const text = plainTerms(token.text);
      const id = uniqueId(slugify(text), usedIds);
      toc.push({ id, text });
      if (html.length) starts.push(html.length);
      html.push(renderHeading(token, id));
    } else if (image) {
      html.push(renderFigure(image));
    } else {
      html.push(md.parser([token]));
    }
  }

  return { sections: starts.map((start, i) => html.slice(start, starts[i + 1]).join('\n')), toc };
}
