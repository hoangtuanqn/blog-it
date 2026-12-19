export type SearchData = { posts: { title: string; category: string; slug: string }[]; topics: string[] };

export const MAX_POST_RESULTS = 5;
const MAX_TOPIC_RESULTS = 3;

const normalize = (text: string) => text.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').toLowerCase();

export type PostHit = { title: string; category: string; href: string };
export type TopicHit = { name: string; href: string };
export type SearchResults = { posts: PostHit[]; topics: TopicHit[]; hrefs: string[] };

const searchPageHref = (query: string) => `/topics?q=${encodeURIComponent(query)}`;

export function buildSearchIndex(data: SearchData) {
  const posts = data.posts.map((post) => ({
    ...post,
    haystack: normalize(`${post.title} ${post.category}`),
  }));
  const topics = data.topics.map((name) => ({ name, haystack: normalize(name) }));

  return (rawQuery: string): SearchResults => {
    const query = normalize(rawQuery);
    if (!query) return { posts: [], topics: [], hrefs: [] };

    const postHits = posts
      .filter((post) => post.haystack.includes(query))
      .slice(0, MAX_POST_RESULTS)
      .map((post) => ({
        title: post.title,
        category: post.category,
        href: post.slug ? `/${post.slug}` : searchPageHref(post.title),
      }));
    const topicHits = topics
      .filter((topic) => topic.haystack.includes(query))
      .slice(0, MAX_TOPIC_RESULTS)
      .map((topic) => ({ name: topic.name, href: `/tag/${encodeURIComponent(topic.name)}` }));

    return {
      posts: postHits,
      topics: topicHits,
      hrefs: [...postHits.map((p) => p.href), ...topicHits.map((t) => t.href), searchPageHref(rawQuery)],
    };
  };
}

/** Thay bài lọc tại chỗ bằng bài server đã xếp hạng, giữ nguyên phần chủ đề. */
export function withRankedPosts(local: SearchResults, posts: PostHit[], query: string): SearchResults {
  const hrefs = [...posts.map((p) => p.href), ...local.topics.map((t) => t.href), searchPageHref(query)];
  return { posts, topics: local.topics, hrefs };
}
