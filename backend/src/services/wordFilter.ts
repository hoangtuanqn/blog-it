import { BANNED_WORDS } from '~/config/bannedWords';

const INSIDE_WORD = '[._*\\-\\u200B-\\u200D]*';
const BETWEEN_WORDS = '[\\s._*\\-\\u200B-\\u200D]*';

// Each letter may repeat ("vclll") and be split by punctuation ("đ.ị.t"); 3+ letters may also be spaced out ("v c l").
function toPattern(entry: string) {
  const words = entry.split(' ').map((word) => [...word].map((letter) => `${letter}+`));
  const joined = words.map((letters) => letters.join(INSIDE_WORD)).join(BETWEEN_WORDS);
  const [first] = words;
  return words.length === 1 && first.length > 2 ? `${joined}|${first.join(' ')}` : joined;
}

const patterns = [...BANNED_WORDS].sort((a, b) => b.length - a.length).map(toPattern);
const BANNED = new RegExp(`(?<![\\p{L}\\p{N}])(?:${patterns.join('|')})(?![\\p{L}\\p{N}])`, 'giu');

// Expects NFC text; `start` is an index into it.
export function findBannedWords(text: string) {
  return [...text.matchAll(BANNED)].map((match) => ({ word: match[0], start: match.index }));
}
