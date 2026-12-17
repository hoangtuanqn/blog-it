import { STORAGE_KEYS } from '@/config/constants';
export type Reading = { slug: string; title: string; url: string; pct: number; t: number };
const KEY = STORAGE_KEYS.reading;

export function getReading(): Reading[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch {
    return [];
  }
}

export function setProgress(item: Omit<Reading, 't'>) {
  const rest = getReading().filter((x) => x.slug !== item.slug);
  const next = item.pct < 0.05 || item.pct >= 0.95 ? rest : [{ ...item, t: Date.now() }, ...rest].slice(0, 5);
  localStorage.setItem(KEY, JSON.stringify(next));
}
