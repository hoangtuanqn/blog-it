// shortcut: highlighter chỉ tô từ khoá/chuỗi/comment (như bản Python), cần chính xác hơn thì thay bằng highlight.js.

export const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const LANG: Record<string, string> = {
  js: 'JavaScript',
  ts: 'TypeScript',
  python: 'Python',
  php: 'PHP',
  sql: 'SQL',
  go: 'Go',
  java: 'Java',
  rust: 'Rust',
  bash: 'Bash',
  sh: 'Shell',
  json: 'JSON',
  html: 'HTML',
  css: 'CSS',
  cpp: 'C++',
  c: 'C',
  cs: 'C#',
};
const KW: Record<string, string> = {
  js: 'import from const function return new await async',
  ts: 'import from const function return new await async',
  python: 'import from def return as',
  php: 'function return const echo',
  sql: 'CREATE TABLE PRIMARY KEY DEFAULT NOT NULL SELECT FROM WHERE INSERT INTO VALUES UPDATE DELETE JOIN',
  go: 'package import func return var const type struct interface go chan select defer range if else for switch case',
  rust: 'fn let mut use pub struct enum impl match return if else for while loop',
  java: 'import class public private static void return new if else for while try catch',
  bash: 'if then else fi for do done while echo export cd',
  sh: 'if then else fi for do done while echo export cd',
  json: 'true false null',
  html: 'html head body div span a p ul ol li script style link meta title img button input form h1 h2 h3 section nav main header footer',
  css: 'display flex grid color background margin padding border width height position font none auto',
  c: 'include define int char float double void struct typedef return if else for while switch case static const sizeof',
  cpp: 'include define int char float double void struct class template typename namespace using return if else for while switch case static const auto new delete',
  cs: 'using namespace class public private static void int string var new return if else for foreach while try catch async await',
};
const GENERIC =
  'const let var function return if else for while class import from export new await async true false null def';

export function highlight(lang: string, code: string) {
  const kw = new Set((KW[lang] ?? GENERIC).split(' '));
  const com =
    lang === 'python' || lang === 'bash' || lang === 'sh' ? '#[^\\n]*' : lang === 'sql' ? '--[^\\n]*' : '//[^\\n]*';
  const re = new RegExp(
    `(${com})|("(?:\\\\.|[^"\\\\\\n])*"|'(?:\\\\.|[^'\\\\\\n])*'|\`[^\`]*\`)|([A-Za-z_]\\w*)|(\\s+|.)`,
    'gs',
  );
  let out = '';
  for (const m of code.matchAll(re)) {
    if (m[1]) out += `<span class="c">${esc(m[1])}</span>`;
    else if (m[2]) out += `<span class="s">${esc(m[2])}</span>`;
    else if (m[3] && kw.has(m[3])) out += `<span class="k">${m[3]}</span>`;
    else out += esc(m[0]);
  }
  return out;
}
