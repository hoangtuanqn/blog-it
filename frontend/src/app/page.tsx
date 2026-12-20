import { PostCard } from '@/components/post/PostCard';
import { ContinueReading } from '@/components/post/ContinueReading';
import { PostRow } from '@/components/post/PostRow';
import { ForYou } from '@/components/post/ForYou';
import { getCategories, getPosts, getTags } from '@/lib/api';
import { postToCard } from '@/lib/format';
import { PAGE_SIZE } from '@/config/constants';
import { DEFAULT_OG, RSS_TYPES, SITE_DESC, SITE_LOCALE, SITE_NAME, SITE_TITLE } from '@/config/site';
import { jsonLdString, siteJsonLd } from '@/lib/seo';
import { AuthorIntro } from './_home/AuthorIntro';
import { InterviewSets } from './_home/InterviewSets';
import { FeaturedPost } from './_home/FeaturedPost';
import { LatestSection } from './_home/LatestSection';
import { PopularTags } from './_home/PopularTags';
import { RecentPosts } from './_home/RecentPosts';

export const metadata = {
  title: { absolute: SITE_TITLE },
  description: SITE_DESC,
  alternates: { canonical: '/', types: RSS_TYPES },
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    locale: SITE_LOCALE,
    title: SITE_TITLE,
    description: SITE_DESC,
    url: '/',
    images: [DEFAULT_OG],
  },
  twitter: { card: 'summary_large_image', title: SITE_TITLE, description: SITE_DESC, images: [DEFAULT_OG.url] },
};

const SIDE_POSTS_MIN_REST = 3;
const MAX_SIDE_POSTS = 4;
const RECENT_POSTS_COUNT = 3;
const MOBILE_SIDE_POSTS = 3;

export default async function HomePage() {
  const [{ items, total }, tags, categories] = await Promise.all([
    getPosts({ limit: PAGE_SIZE.home }),
    getTags(),
    getCategories(),
  ]);
  const all = items.map(postToCard);
  const [main, ...rest] = all;
  const side = rest.length >= SIDE_POSTS_MIN_REST ? rest.slice(0, MAX_SIDE_POSTS) : [];
  const latest = rest.slice(side.length);

  if (!main) return <EmptyHome />;

  return (
    <main id="main" className="max-w-7xl mx-auto px-4">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(siteJsonLd()) }} />
      <h1 className="sr-only">{SITE_TITLE}</h1>

      <section className="pt-6 sm:pt-8" aria-label="Bài nổi bật">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-3 sm:gap-x-5 sm:gap-y-7 lg:grid-cols-4">
          <FeaturedPost post={main} hasSidePosts={side.length > 0} />
          {side.map((p, i) => (
            <div key={p.href} className={i >= MOBILE_SIDE_POSTS ? 'max-sm:hidden' : ''}>
              <div className="sm:hidden">
                <PostRow post={p} />
              </div>
              <div className="max-sm:hidden">
                <PostCard post={p} showDesc />
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-16 pb-16">
        <ContinueReading />
        <ForYou />
        {(latest.length > 0 || side.length > MOBILE_SIDE_POSTS) && (
          <LatestSection
            posts={latest}
            mobileExtra={side.slice(MOBILE_SIDE_POSTS)}
            categories={categories}
            shown={all.map((p) => p.href)}
            total={total}
          />
        )}

        <InterviewSets />

        <div className={`${latest.length ? 'mt-16 border-t border-line pt-10' : 'mt-14'} grid gap-10 md:grid-cols-3`}>
          <RecentPosts posts={all.slice(0, RECENT_POSTS_COUNT)} />
          {tags.length > 0 && <PopularTags tags={tags} />}
          <AuthorIntro />
        </div>
      </div>
    </main>
  );
}

function EmptyHome() {
  return (
    <main id="main" className="max-w-6xl mx-auto px-4 py-24 text-center">
      <h1 className="font-display text-3xl font-bold">Chưa có bài viết nào</h1>
      <p className="mt-3 text-muted">Quay lại sau nhé, bài mới sẽ sớm xuất hiện.</p>
    </main>
  );
}
