import { PAGE_SIZE } from '@/config/constants';
import type { Metadata } from 'next';
import Form from 'next/form';
import Link from 'next/link';
import { PostCard } from '@/components/post/PostCard';
import { getCategories, getPosts, getTags } from '@/lib/api';
import { categoryHref, categoryLabel, postToCard } from '@/lib/format';

export const metadata: Metadata = { title: 'Không tìm thấy trang', robots: { index: false, follow: false } };

export default async function NotFound() {
  const [{ items }, categories, tags] = await Promise.all([
    getPosts({ limit: PAGE_SIZE.notFound }),
    getCategories(),
    getTags(),
  ]);
  const posts = items.map(postToCard);
  return (
    <main id="main" className="max-w-6xl mx-auto px-4 py-24 text-center">
      <p className="font-mono text-sm font-bold tracking-[0.2em] text-accent">LỖI 404</p>
      <h1 className="mt-4 font-display text-5xl md:text-6xl font-extrabold tracking-tight">Không tìm thấy trang này</h1>
      <p className="mx-auto mt-4 max-w-md text-lg text-muted">
        Đường dẫn có thể đã đổi hoặc bài viết đã được gỡ. Thử tìm lại, hoặc quay về những chỗ dưới đây.
      </p>
      <Form role="search" action="/topics" className="mx-auto mt-8 max-w-md">
        <input
          type="search"
          name="q"
          placeholder="Tìm bài viết, chủ đề…"
          aria-label="Tìm kiếm"
          className="w-full rounded-full bg-card border border-line px-5 py-3 outline-none focus:border-accent"
        />
      </Form>
      <div className="mt-8 flex flex-wrap justify-center gap-3 text-sm font-semibold">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center rounded-full bg-accent px-6 text-onacc transition hover:opacity-90"
        >
          Về trang chủ
        </Link>
        <Link
          href="/topics"
          className="inline-flex min-h-11 items-center rounded-full border border-line px-6 transition hover:border-accent hover:text-accent"
        >
          Tất cả chủ đề
        </Link>
        <Link
          href="/series"
          className="inline-flex min-h-11 items-center rounded-full border border-line px-6 transition hover:border-accent hover:text-accent"
        >
          Series
        </Link>
      </div>

      {posts.length > 0 && (
        <section aria-label="Bài viết mới nhất" className="mt-20 text-left">
          <h2 className="font-display text-2xl font-extrabold tracking-tight">Có thể bạn muốn đọc</h2>
          <div className="mt-6 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => (
              <PostCard key={p.href} post={p} variant="default" />
            ))}
          </div>
        </section>
      )}
      <section aria-label="Chuyên mục và chủ đề" className="mt-14 text-left grid gap-8 md:grid-cols-2">
        <div>
          <h2 className="font-display text-lg font-bold">Chuyên mục</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {categories.map((c) => (
              <Link
                key={c.name}
                href={categoryHref(c.name)}
                className="rounded-full border border-line px-4 py-2 text-sm text-muted transition hover:border-accent hover:text-accent"
              >
                {categoryLabel(c.name)}
              </Link>
            ))}
          </div>
        </div>
        <div>
          <h2 className="font-display text-lg font-bold">Chủ đề phổ biến</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {tags.slice(0, 12).map((t) => (
              <Link
                key={t.name}
                href={`/tag/${encodeURIComponent(t.name)}`}
                className="rounded-full border border-line px-4 py-2 text-sm text-muted transition hover:border-accent hover:text-accent"
              >
                {t.name}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
