const HOSTS = new Set(['img.shields.io', 'shields.io', 'badgen.net', 'badge.fury.io', 'codecov.io']);
const MAX = 10;

export type Badge = { src: string; alt: string };

/** Lấy ảnh badge trong README; ảnh minh họa, logo và đường dẫn tương đối bị bỏ qua. */
export function readmeBadges(readme: string): Badge[] {
  const found = new Map<string, string>();
  // cả cú pháp markdown ![alt](url) lẫn thẻ <img src alt>
  for (const match of readme.matchAll(/!\[([^\]]*)\]\(\s*<?([^\s)>]+)[^)]*\)|<img\b[^>]*>/gi)) {
    const src = match[2] ?? /\ssrc=["']([^"']+)["']/i.exec(match[0])?.[1];
    const alt = match[1] ?? /\salt=["']([^"']*)["']/i.exec(match[0])?.[1] ?? '';
    const url = src ? URL.parse(src.replaceAll('&amp;', '&')) : null;
    if (url?.protocol !== 'https:') continue;
    if (!HOSTS.has(url.hostname) && !/badge/i.test(url.pathname)) continue;
    if (!found.has(url.href)) found.set(url.href, alt);
    if (found.size === MAX) break;
  }
  return [...found].map(([src, alt]) => ({ src, alt }));
}
