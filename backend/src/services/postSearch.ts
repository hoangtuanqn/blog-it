import { SEARCH, STOPWORDS } from '~/config/search';

type Fields = { title: string; summary: string; body: string };
type Field = { words: Set<string>; text: string };
export type SearchDoc = { id: string } & Record<keyof Fields, Field>;

const fold = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/đ/g, 'd');

const split = (text: string) => text.split(/[^\p{L}\p{N}#+]+/u).filter(Boolean);

const words = (value: string) => split(value.normalize('NFC').toLowerCase());

// Bài giữ cả hai dạng có dấu và không dấu, câu hỏi giữ nguyên: gõ “cà” không khớp “cả”, gõ “dang nhap” vẫn ra “đăng nhập”.
// shortcut: “hoà” và “hóa” kiểu đặt dấu cũ/mới bị coi là khác nhau; chuẩn hóa vị trí dấu nếu có người gặp
const field = (value: string): Field => {
  const exact = words(value);
  const folded = exact.map(fold);
  return { words: new Set([...exact, ...folded]), text: ` ${exact.join(' ')} | ${folded.join(' ')} ` };
};

export const buildDoc = (id: string, { title, summary, body }: Fields): SearchDoc => ({
  id,
  title: field(title),
  summary: field(summary),
  body: field(body),
});

function parseQuery(query: string) {
  const raw = words(query.slice(0, SEARCH.queryMax));
  const meaningful = raw.filter((word) => !STOPWORDS.has(word));
  const terms = [...new Set(meaningful.length ? meaningful : raw)].slice(0, SEARCH.termsMax);
  const pairs = raw.slice(1).map((word, i) => ` ${raw[i]} ${word} `);
  return { terms, pairs: [...new Set(pairs)], phrase: raw.join(' ') };
}

// từ càng hiếm càng nặng; từ không bài nào có nặng nhất, nên câu lạc đề không lọt nhờ vài âm tiết phổ biến
function rarity(docs: SearchDoc[], term: string) {
  const found = docs.filter((doc) =>
    Object.keys(SEARCH.weights).some((name) => doc[name as keyof Fields].words.has(term)),
  );
  return Math.log(1 + docs.length / (found.length + 0.5));
}

function scoreDoc(doc: SearchDoc, { terms, pairs, phrase }: ReturnType<typeof parseQuery>, rarities: number[]) {
  const fields = Object.entries(SEARCH.weights) as [keyof Fields, number][];
  let score = 0;
  let matched = 0;
  let total = 0;
  terms.forEach((term, i) => {
    total += rarities[i];
    const best = fields.find(([name]) => doc[name].words.has(term));
    if (!best) return;
    matched += rarities[i];
    score += best[1] * rarities[i];
  });
  if ([...doc.title.words][0] === terms[0]) score += SEARCH.titleStartBonus;
  for (const pair of pairs) {
    const best = fields.find(([name]) => doc[name].text.includes(pair));
    if (best) score += best[1] * SEARCH.pairBonus;
  }
  // hỏi đúng tên đề hay tag (“hành vi devops”) thì hơn câu chỉ tình cờ chứa mấy chữ đó
  if (terms.length > 1 && terms.every((term) => doc.summary.words.has(term))) score *= SEARCH.allInSummaryFactor;
  const hasPhrase =
    phrase.length >= SEARCH.phraseMinLength && (doc.title.text.includes(phrase) || doc.summary.text.includes(phrase));
  if (hasPhrase) return score + SEARCH.phraseBonus;
  return matched > 0 && matched >= total * SEARCH.minMatchRatio ? score : 0;
}

/** `docs` đã xếp mới trước; sort ổn định nên bài bằng điểm giữ thứ tự đó. */
export function rankPosts(docs: SearchDoc[], query: string): string[] {
  const parsed = parseQuery(query);
  if (!parsed.terms.length) return [];
  const rarities = parsed.terms.map((term) => rarity(docs, term));
  const hits = docs.map((doc) => ({ id: doc.id, score: scoreDoc(doc, parsed, rarities) }));
  const floor = Math.max(...hits.map((hit) => hit.score), 0) * SEARCH.tailRatio;
  return hits
    .filter((hit) => hit.score > 0 && hit.score >= floor)
    .sort((a, b) => b.score - a.score)
    .map((hit) => hit.id);
}
