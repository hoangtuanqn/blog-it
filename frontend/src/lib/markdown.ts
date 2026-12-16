import { Marked, type Token, type Tokens } from "marked";
import { publicPath } from "./format";

// Tập con markdown giống legacy/data/build_post.py: ```code (liền nhau = tab), ![ảnh](src "chú thích"),
// ## mục (có anchor + mục lục), bảng, danh sách, đoạn văn, `code`, **đậm**, [link](url). Thêm: ol, blockquote, h3.
// shortcut: highlighter chỉ tô từ khoá/chuỗi/comment (như bản Python), cần chính xác hơn thì thay bằng highlight.js.

export const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const slugify = (s: string) =>
  s.toLowerCase().replace(/đ/g, "d").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

export const LANG: Record<string, string> = { js: "JavaScript", ts: "TypeScript", python: "Python", php: "PHP", sql: "SQL", go: "Go", java: "Java", rust: "Rust", bash: "Bash", sh: "Shell", json: "JSON", html: "HTML", css: "CSS", cpp: "C++", c: "C", cs: "C#" };
const KW: Record<string, string> = {
  js: "import from const function return new await async",
  ts: "import from const function return new await async",
  python: "import from def return as",
  php: "function return const echo",
  sql: "CREATE TABLE PRIMARY KEY DEFAULT NOT NULL SELECT FROM WHERE INSERT INTO VALUES UPDATE DELETE JOIN",
  go: "package import func return var const type struct interface go chan select defer range if else for switch case",
  rust: "fn let mut use pub struct enum impl match return if else for while loop",
  java: "import class public private static void return new if else for while try catch",
  bash: "if then else fi for do done while echo export cd",
  sh: "if then else fi for do done while echo export cd",
  json: "true false null",
  html: "html head body div span a p ul ol li script style link meta title img button input form h1 h2 h3 section nav main header footer",
  css: "display flex grid color background margin padding border width height position font none auto",
  c: "include define int char float double void struct typedef return if else for while switch case static const sizeof",
  cpp: "include define int char float double void struct class template typename namespace using return if else for while switch case static const auto new delete",
  cs: "using namespace class public private static void int string var new return if else for foreach while try catch async await",
};
// ngôn ngữ chưa có bảng riêng: bộ từ khóa chung, tốt hơn không tô gì
const GENERIC = "const let var function return if else for while class import from export new await async true false null def";

export function highlight(lang: string, code: string) {
  const kw = new Set((KW[lang] ?? GENERIC).split(" "));
  const com = lang === "python" || lang === "bash" || lang === "sh" ? "#[^\\n]*" : lang === "sql" ? "--[^\\n]*" : "//[^\\n]*";
  const re = new RegExp(`(${com})|("(?:\\\\.|[^"\\\\\\n])*"|'(?:\\\\.|[^'\\\\\\n])*'|\`[^\`]*\`)|([A-Za-z_]\\w*)|(\\s+|.)`, "gs");
  let out = "";
  for (const m of code.matchAll(re)) {
    if (m[1]) out += `<span class="c">${esc(m[1])}</span>`;
    else if (m[2]) out += `<span class="s">${esc(m[2])}</span>`;
    else if (m[3] && kw.has(m[3])) out += `<span class="k">${m[3]}</span>`;
    else out += esc(m[0]);
  }
  return out;
}

const SAFE_URL = /^(https?:|mailto:|\/|#)/i;

const md = new Marked({
  renderer: {
    // nội dung từ DB: không cho HTML thô lọt qua
    html: ({ text }) => esc(text),
    link({ href, tokens }) {
      const safe = SAFE_URL.test(href) ? href : "#";
      const ext = /^https?:/i.test(safe);
      return `<a href="${esc(safe)}"${ext ? ' target="_blank" rel="noopener noreferrer"' : ""}>${this.parser.parseInline(tokens)}</a>`;
    },
    image: ({ href, text }) => `<img src="${esc(publicPath(href))}" alt="${esc(text)}" loading="lazy" class="w-full h-auto rounded-xl border border-line">`,
  },
});

function codeFig(t: Tokens.Code, hidden = false, idx?: number) {
  const lang = (t.lang ?? "").trim();
  return (
    `<figure class="code"${idx !== undefined ? ` data-panel="${idx}"` : ""}${hidden ? " hidden" : ""}>` +
    `<div class="flex items-center justify-between border-b border-line px-4 py-2 text-xs font-mono text-muted"><span>${esc(LANG[lang] ?? (lang || "code"))}</span>` +
    `<button type="button" data-copy class="rounded px-2 py-1 hover:bg-line hover:text-fg transition">Sao chép</button></div>` +
    `<pre><code>${highlight(lang, t.text)}</code></pre></figure>`
  );
}

function codeGroup(blocks: Tokens.Code[]) {
  if (blocks.length === 1) return codeFig(blocks[0]);
  const name = (b: Tokens.Code) => esc(LANG[b.lang ?? ""] ?? (b.lang || "code"));
  const tabs = blocks.map((b, i) => `<button type="button" class="tab-btn" aria-selected="${i === 0}">${name(b)}</button>`).join("");
  const panels = blocks.map((b, i) => codeFig(b, i > 0, i)).join("");
  return `<div data-tabs class="not-prose"><div class="mb-2 flex flex-wrap gap-2" role="tablist">${tabs}</div>${panels}</div>`;
}

export type RenderedPost = { before: string; after: string; toc: { id: string; text: string }[]; hasSplit: boolean };

/** Trả về HTML đã escape/sanitize, tách đôi tại mục ## thứ 6 để chèn khối đăng ký bản tin giữa bài (như legacy). */
export function renderMarkdown(src: string): RenderedPost {
  const tokens = md.lexer(src);
  const out: string[] = [];
  const toc: RenderedPost["toc"] = [];
  let splitAt = -1;

  for (let i = 0; i < tokens.length; i++) {
    const t: Token = tokens[i];
    if (t.type === "space") continue;
    if (t.type === "code") {
      const group = [t as Tokens.Code];
      let j = i + 1;
      while (j < tokens.length && (tokens[j].type === "space" || tokens[j].type === "code")) {
        if (tokens[j].type === "code") group.push(tokens[j] as Tokens.Code);
        j++;
      }
      i = j - 1;
      out.push(codeGroup(group));
    } else if (t.type === "heading" && (t as Tokens.Heading).depth === 2) {
      const h = t as Tokens.Heading;
      const id = slugify(h.text);
      toc.push({ id, text: h.text });
      if (toc.length === 6) splitAt = out.length;
      out.push(`<h2 id="${id}"><a href="#${id}" class="anchor" aria-label="Liên kết tới mục này">#</a>${md.parseInline(h.text)}</h2>`);
    } else if (t.type === "paragraph" && (t as Tokens.Paragraph).tokens.length === 1 && (t as Tokens.Paragraph).tokens[0].type === "image") {
      const img = (t as Tokens.Paragraph).tokens[0] as Tokens.Image;
      const cap = img.title ? `<figcaption class="mt-2 text-center text-xs text-muted">${md.parseInline(img.title)}</figcaption>` : "";
      out.push(`<figure class="not-prose"><img src="${esc(publicPath(img.href))}" alt="${esc(img.text)}" loading="lazy" class="w-full h-auto rounded-xl border border-line">${cap}</figure>`);
    } else {
      out.push(md.parser([t]));
    }
  }
  return {
    before: out.slice(0, splitAt < 0 ? out.length : splitAt).join("\n"),
    after: splitAt < 0 ? "" : out.slice(splitAt).join("\n"),
    toc,
    hasSplit: splitAt >= 0,
  };
}
