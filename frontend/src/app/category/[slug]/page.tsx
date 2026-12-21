import { MIN_INDEXABLE } from '@/config/constants';
import { SITE_NAME } from '@/config/site';
import type { Metadata } from 'next';
import Link from 'next/link';
import { PostCard } from '@/components/post/PostCard';
import { getCategories, getPosts } from '@/lib/api';
import { categoryHref, categoryLabel, postToCard } from '@/lib/format';
import { categoryJsonLd, jsonLdString, pageMetadata } from '@/lib/seo';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const name = categoryLabel(decodeURIComponent((await params).slug));
  const url = categoryHref(name);
  const { total } = await getPosts({ category: decodeURIComponent((await params).slug).toLowerCase(), limit: 1 });
  const metadata = pageMetadata({
    title: `${name} – Chuyên mục`,
    description: `Các bài viết ${name} của ${SITE_NAME}: kiến thức, kinh nghiệm thực tế và hướng dẫn chi tiết, cập nhật thường xuyên.`,
    path: url,
  });
  return total < MIN_INDEXABLE.categoryPosts ? { ...metadata, robots: { index: false, follow: true } } : metadata;
}

export default async function CategoryPage({ params }: Props) {
  const slug = decodeURIComponent((await params).slug).toLowerCase();
  const [{ items }, categories] = await Promise.all([getPosts({ category: slug }), getCategories()]);
  const posts = items.map(postToCard);
  const name = posts[0]?.category ?? categoryLabel(slug);

  return (
    <main id="main" className="max-w-6xl mx-auto px-4 pb-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(categoryJsonLd(name, categoryHref(name))) }}
      />
      <nav aria-label="Breadcrumb" className="pt-8 text-sm text-muted">
        <Link href="/" className="hover:text-fg">
          Blog
        </Link>{' '}
        / <span className="text-fg">Chuyên mục</span>
      </nav>
      <section className="pt-6 pb-8">
        <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-accent">Chuyên mục</p>
        <h1 className="mt-3 font-display text-4xl md:text-5xl font-extrabold tracking-tight">{name}</h1>
        {posts.length > 0 && <p className="mt-3 text-lg text-muted">{posts.length} bài viết</p>}
      </section>
      <nav aria-label="Chọn chuyên mục" className="flex gap-2 overflow-x-auto pb-2">
        {categories
          .map((c) => c.name)
          .map((c) => {
            const on = c.toLowerCase() === slug;
            return (
              <Link
                key={c}
                href={categoryHref(c)}
                aria-current={on ? 'page' : undefined}
                className={`shrink-0 rounded-md border px-4 py-2 text-sm font-medium transition ${on ? 'bg-accent text-onacc border-accent' : 'border-line text-muted hover:border-accent hover:text-accent'}`}
              >
                {categoryLabel(c)}
              </Link>
            );
          })}
      </nav>
      {posts.length > 0 ? (
        <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
          {posts.map((p, i) => (
            <PostCard key={p.title} post={p} variant={i % 5 === 0 ? 'wide' : 'default'} priority={i === 0} />
          ))}
        </div>
      ) : (
        <div className="mt-12 rounded-2xl border border-line bg-card p-10 text-center">
          <p className="font-display text-xl font-bold">Chưa có bài nào trong chuyên mục này</p>
          <p className="mt-2 text-muted">Bạn thử chọn chuyên mục khác ở phía trên, hoặc quay về trang chủ.</p>
          <Link
            href="/"
            className="mt-5 inline-flex min-h-11 items-center rounded-full bg-accent px-6 font-semibold text-onacc transition hover:opacity-90"
          >
            Về trang chủ
          </Link>
        </div>
      )}
    </main>
  );
}
