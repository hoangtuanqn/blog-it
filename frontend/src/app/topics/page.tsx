import { PAGE_SIZE } from '@/config/constants';
import type { Metadata } from 'next';
import Link from 'next/link';
import { PostCard } from '@/components/post/PostCard';
import { getPosts, getTags } from '@/lib/api';
import { postToCard } from '@/lib/format';
import { pageMetadata } from '@/lib/seo';
import { AskByProblem } from './AskByProblem';
import { TopicList } from './TopicList';

export const metadata: Metadata = pageMetadata({
  title: 'Tất cả chủ đề',
  description:
    'Danh sách các chủ đề lập trình, kiến trúc hệ thống, DevOps trên Tuấn IT. Gõ để lọc nhanh hoặc nhảy tới chữ cái.',
  path: '/topics',
});

export default async function TopicsPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const [{ q }, topics] = await Promise.all([searchParams, getTags()]);
  const found = q?.trim()
    ? await Promise.all([
        getPosts({ q: q.trim(), limit: PAGE_SIZE.search }),
        getPosts({ tag: q.trim(), limit: PAGE_SIZE.search }),
      ])
    : [];
  const posts = [...new Map(found.flatMap((r) => r.items).map((p) => [p.id, p])).values()].map(postToCard);
  return (
    <main id="main" className="max-w-6xl mx-auto px-4 pt-12 pb-20">
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href="/" className="hover:text-fg">
          Blog
        </Link>{' '}
        / <span className="text-fg">Chủ đề</span>
      </nav>
      <h1 className="mt-4 font-display text-4xl md:text-5xl font-extrabold tracking-tight">Tất cả chủ đề</h1>
      {q?.trim() && (
        <section aria-label="Bài viết khớp" className="mt-8">
          <h2 className="font-display text-2xl font-bold">Bài viết khớp “{q.trim()}”</h2>
          {posts.length > 0 ? (
            <div className="mt-6 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((p) => (
                <PostCard key={p.href} post={p} variant="default" />
              ))}
            </div>
          ) : (
            <p className="mt-3 text-muted">Chưa có bài nào khớp. Thử một chủ đề trong danh sách bên dưới.</p>
          )}
          <AskByProblem key={q} query={q.trim()} />
        </section>
      )}
      <TopicList key={q} topics={topics} initialQ={q} />
    </main>
  );
}
