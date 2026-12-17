import type { RowDataPacket } from 'mysql2';

export function rankByTagWeight<T extends RowDataPacket>(posts: T[], weightRows: RowDataPacket[], limit: number) {
  const tagWeight = Object.fromEntries(weightRows.map((row) => [row.tag, Number(row.weight)]));

  // Posts arrive newest first, so the recency bonus (below 1) only breaks ties in favour of newer posts.
  const scored = posts.map((post, index) => {
    const tagScore = post.tags.reduce((sum: number, tag: string) => sum + (tagWeight[tag] || 0), 0);
    const recencyBonus = (posts.length - index) / posts.length;
    return { ...post, score: tagScore + recencyBonus };
  });
  scored.sort((a, b) => b.score - a.score);

  return scored.slice(0, limit).map(({ score, ...post }) => post);
}
