export interface Ad {
  id: number;
  title: string;
  link: string;
  image: string;
  keywords: string;
}

/** Banner khớp nhiều từ khóa nhất với bài; hòa hoặc không khớp thì chia đều theo slug (cố định cho mỗi bài). */
export function pickAd<T extends Ad>(ads: T[], topics: string[], slug: string): T | null {
  const wanted = new Set(topics.map((topic) => topic.toLowerCase()));
  const scored = ads.map((ad) => ({
    ad,
    score: ad.keywords.split(',').filter((keyword) => wanted.has(keyword.trim().toLowerCase())).length,
  }));
  const best = Math.max(0, ...scored.map((item) => item.score));
  const pool = scored.filter((item) => item.score === best);
  if (!pool.length) return null;

  const hash = [...slug].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) >>> 0, 0);
  return pool[hash % pool.length].ad;
}
