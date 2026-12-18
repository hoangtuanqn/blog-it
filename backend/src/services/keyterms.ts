// âm tiết tiếng Việt viết không dấu (khi, trong, cho); chữ ASCII không khớp mẫu này coi là thuật ngữ
const VIETNAMESE = /^(ngh|ng|nh|ch|gh|gi|kh|ph|th|tr|qu|[bcdghklmnpqrstvx])?[aeiouy]{1,3}(ng|nh|ch|[cmnpt])?$/i;
const ACRONYM_OR_CAMEL = /^.+[A-Z]/;
// giới hạn của Scribe là 1000 từ, nhưng quá 100 từ thì mỗi lần chép bị tính tiền tối thiểu 20 giây
const MAX_TERMS = 100;

/** Thuật ngữ trong nội dung câu hỏi, để báo trước cho bên chép lời. Chữ đứng trước được ưu tiên. */
export function keyterms(...texts: string[]) {
  const found = new Map<string, string>();
  const add = (term: string) => {
    const clean = term.replace(/\(.*?\)/g, '').trim();
    if (clean.length < 2 || clean.length > 50 || clean.split(/\s+/).length > 5 || /[<>{}[\]\\]/.test(clean)) return;
    if (!found.has(clean.toLowerCase())) found.set(clean.toLowerCase(), clean);
  };
  for (const text of texts) {
    const prose = text
      .normalize('NFC')
      .replace(/```[\s\S]*?```/g, ' ')
      .replace(/\]\([^)]*\)|https?:\/\/\S+/g, ' ');
    for (const [, code] of prose.matchAll(/`([^`\n]+)`/g)) add(code);
    for (const [word] of prose.matchAll(/\p{L}[\p{L}\p{N}]*/gu)) {
      if (/^[a-z0-9]+$/i.test(word) && (ACRONYM_OR_CAMEL.test(word) || !VIETNAMESE.test(word))) add(word);
    }
  }
  return [...found.values()].slice(0, MAX_TERMS);
}
