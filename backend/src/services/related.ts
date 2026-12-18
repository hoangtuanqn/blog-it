import { keyterms } from '~/services/keyterms';

// thuật ngữ nằm trong quá nhiều chủ đề khác nhau: chung mỗi từ này chưa phải là liên quan
const GENERIC = new Set([
  'api',
  'app',
  'code',
  'server',
  'client',
  'web',
  'data',
  'it',
  'ai',
  'url',
  'http',
  'android',
]);

/** Xếp các mục theo số thuật ngữ chung với câu đang xem; thuật ngữ càng hiếm càng nặng, quá phổ biến thì bỏ. */
export function related<T>(subject: string, candidates: T[], textOf: (item: T) => string, limit: number) {
  const termsOf = (text: string) =>
    keyterms(text)
      .map((term) => term.toLowerCase())
      .filter((term) => !GENERIC.has(term));
  const wanted = new Set(termsOf(subject));
  const found = candidates.map((item) => ({ item, shared: termsOf(textOf(item)).filter((term) => wanted.has(term)) }));
  const uses = new Map<string, number>();
  for (const { shared } of found) for (const term of shared) uses.set(term, (uses.get(term) ?? 0) + 1);
  // từ như API, code xuất hiện khắp nơi thì không nói lên hai mục liên quan nhau
  const common = Math.max(5, candidates.length * 0.05);
  return found
    .map(({ item, shared }) => ({
      item,
      score: shared.reduce((sum, term) => sum + (uses.get(term)! > common ? 0 : 1 / uses.get(term)!), 0),
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ item }) => item);
}
