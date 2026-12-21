export type FaqItem = { question: string; answer: string };

const plain = (s: string) =>
  s
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*`_]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

/** Lấy cặp hỏi-đáp từ mục `## Câu hỏi thường gặp` (mỗi đoạn mở bằng `**Câu hỏi?**`). Dưới 2 cặp thì trả []. */
export function extractFaq(markdown: string): FaqItem[] {
  const text = markdown.replace(/\r\n/g, '\n');
  const start = text.match(/^## +Câu hỏi thường gặp\s*$/im);
  if (!start || start.index === undefined) return [];
  const rest = text.slice(start.index + start[0].length);
  const end = rest.search(/^## /m);
  const body = end < 0 ? rest : rest.slice(0, end);
  const items: FaqItem[] = [];
  for (const para of body.split(/\n\s*\n/)) {
    const m = para.trim().match(/^\*\*([^*]+\?)\*\*\s*([\s\S]+)$/);
    if (!m) continue;
    const question = plain(m[1]);
    const answer = plain(m[2]);
    if (question && answer) items.push({ question, answer });
  }
  return items.length >= 2 ? items : [];
}
