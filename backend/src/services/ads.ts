import { AD_MAX_PER_POST, AD_SECOND_MIN_WORDS } from '~/config/constants';

export interface Ad {
  id: number;
  title: string;
  link: string;
  image: string;
  image_wide?: string;
  keywords: string;
}

const hash = (text: string) => [...text].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) >>> 0, 0);

export const adCount = (content: string) => (content.split(/\s+/).length >= AD_SECOND_MIN_WORDS ? AD_MAX_PER_POST : 1);

/**
 * Mỗi sản phẩm (link) tối đa một banner trong bài. Sản phẩm khớp nhiều từ khóa đứng trước; hòa thì chia theo slug. Kết
 * quả cố định cho mỗi bài.
 */
export function pickAds<T extends Ad>(ads: T[], topics: string[], slug: string, count: number): T[] {
  const wanted = new Set(topics.map((topic) => topic.toLowerCase()));
  const score = (ad: T) => ad.keywords.split(',').filter((keyword) => wanted.has(keyword.trim().toLowerCase())).length;

  const products = new Map<string, T[]>();
  for (const ad of ads) products.set(ad.link, [...(products.get(ad.link) ?? []), ad]);

  return [...products]
    .map(([link, images]) => ({ images, score: Math.max(...images.map(score)), order: hash(slug + link) }))
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .slice(0, count)
    .map(({ images }) => images[hash(slug) % images.length]);
}
