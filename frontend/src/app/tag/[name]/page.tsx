import { SITE_NAME } from '@/config/site';
import { PAGE_SIZE } from '@/config/constants';
import type { Metadata } from 'next';
import Link from 'next/link';
import { PostCard } from '@/components/post/PostCard';
import { getPosts, getTags } from '@/lib/api';
import { postToCard } from '@/lib/format';
import { pageMetadata } from '@/lib/seo';

type Props = { params: Promise<{ name: string }> };
const nameOf = async (p: Props['params']) => decodeURIComponent((await p).name);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const name = await nameOf(params);
  const metadata = pageMetadata({
    title: `Chủ đề: ${name}`,
    description: `Các bài viết về ${name} trên ${SITE_NAME}.`,
    path: `/tag/${encodeURIComponent(name)}`,
  });
  // thin listing pages: keep them out of the index, let crawlers follow the post links
  return { ...metadata, robots: { index: false, follow: true } };
}

export default async function TagPage({ params }: Props) {
  const name = await nameOf(params);
  const [{ items }, tags] = await Promise.all([getPosts({ tag: name, limit: PAGE_SIZE.tag }), getTags()]);
  const posts = items.map(postToCard);
  const related = tags.filter((t) => t.name !== name).slice(0, 12);

  return (
    <main id="main" className="max-w-6xl mx-auto px-4 pb-20">
      <nav aria-label="Breadcrumb" className="pt-8 text-sm text-muted">
        <Link href="/" className="hover:text-fg">
          Blog
        </Link>{' '}
        /{' '}
        <Link href="/topics" className="hover:text-fg">
          Chủ đề
        </Link>{' '}
        / <span className="text-fg">{name}</span>
      </nav>
      <section className="pt-6 pb-8">
        <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-accent">Chủ đề</p>
        <h1 className="mt-3 font-display text-4xl md:text-5xl font-extrabold tracking-tight">{name}</h1>
        {posts.length > 0 && <p className="mt-3 text-lg text-muted">{posts.length} bài viết</p>}
      </section>
      {posts.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
          {posts.map((p, i) => (
            <PostCard key={p.href} post={p} variant="default" priority={i === 0} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-line bg-card p-10 text-center">
          <p className="font-display text-xl font-bold">Chưa có bài nào với chủ đề “{name}”</p>
          <p className="mt-2 text-muted">Thử chọn chủ đề khác bên dưới hoặc xem tất cả chủ đề.</p>
        </div>
      )}
      <section aria-label="Chủ đề khác" className="mt-14">
        <h2 className="font-display text-xl font-bold">Chủ đề khác</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {related.map((t) => (
            <Link
              key={t.name}
              href={`/tag/${encodeURIComponent(t.name)}`}
              className="rounded-full border border-line px-4 py-2 text-sm text-muted transition hover:border-accent hover:text-accent"
            >
              {t.name} <span className="text-xs">{t.count}</span>
            </Link>
          ))}
          <Link
            href="/topics"
            className="rounded-full border border-line px-4 py-2 text-sm font-medium text-accent transition hover:border-accent"
          >
            Tất cả chủ đề →
          </Link>
        </div>
      </section>
    </main>
  );
}
