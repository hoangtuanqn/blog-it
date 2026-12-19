import { BANNED_WORDS } from '~/config/bannedWords';
import { SUSPICIOUS_WORDS } from '~/config/suspiciousWords';
import { MORE_SUSPICIOUS_WORDS } from '~/config/moreSuspiciousWords';

const INSIDE_WORD = '[._*\\-\\u200B-\\u200D]*';
const BETWEEN_WORDS = '[\\s._*\\-\\u200B-\\u200D]*';

// Each letter may repeat ("vclll") and be split by punctuation ("đ.ị.t"); 3+ letters may also be spaced out ("v c l").
function toPattern(entry: string) {
  const words = entry
    .split(' ')
    .map((word) => [...word].map((letter) => `${letter.replace(/[.*+?^${}()|[\]\\]/, '\\$&')}+`));
  const joined = words.map((letters) => letters.join(INSIDE_WORD)).join(BETWEEN_WORDS);
  const [first] = words;
  return words.length === 1 && first.length > 2 ? `${joined}|${first.join(' ')}` : joined;
}

// Lowercase, no separators, no repeated letters: a match in the text implies its key is inside the text's key.
const toKey = (text: string) =>
  text
    .toLowerCase()
    .replace(/[\s._*\-\u200B-\u200D]+/g, '')
    .replace(/(.)\1+/gu, '$1');

// Matches carry `start`, an index into the text, which must be NFC.
// One regex over the whole list takes a second on a long comment, so only likely entries go into it.
function createFinder(entries: string[]) {
  const list = [...entries]
    .sort((a, b) => b.length - a.length)
    .map((entry) => ({ key: toKey(entry), pattern: toPattern(entry) }));

  return (text: string) => {
    const textKey = toKey(text);
    const likely = list.filter(({ key }) => textKey.includes(key));
    if (!likely.length) return [];
    const patterns = likely.map(({ pattern }) => pattern).join('|');
    const regex = new RegExp(`(?<![\\p{L}\\p{N}])(?:${patterns})(?![\\p{L}\\p{N}])`, 'giu');
    return [...text.matchAll(regex)].map((match) => ({ word: match[0], start: match.index }));
  };
}

export const findBannedWords = createFinder(BANNED_WORDS);
export const findSuspiciousWords = createFinder([...SUSPICIOUS_WORDS, ...MORE_SUSPICIOUS_WORDS]);
