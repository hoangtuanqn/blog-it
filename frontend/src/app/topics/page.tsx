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
  const query = q?.trim() ?? '';
  const matchesTopic = topics.some((t) => t.name.toLowerCase().includes(query.toLowerCase()));
  const found = query
    ? await Promise.all([
        getPosts({ q: query, limit: PAGE_SIZE.search }),
        getPosts({ tag: query, limit: PAGE_SIZE.search }),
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
      {query ? (
        <AskByProblem
          key={query}
          query={query}
          heading={
            <h1 className="min-w-0 break-words font-display text-2xl font-extrabold tracking-tight md:text-3xl">
              Kết quả cho “{query}”
            </h1>
          }
        />
      ) : (
        <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight md:text-5xl">Tất cả chủ đề</h1>
      )}
      {query && (
        <>
          <section aria-labelledby="keyword-title" className="mt-12">
            <h2 id="keyword-title" className="font-display text-2xl font-bold">
              Bài khớp từ khóa
            </h2>
            {posts.length > 0 ? (
              <div className="mt-6 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                {posts.map((p) => (
                  <PostCard key={p.href} post={p} variant="default" />
                ))}
              </div>
            ) : (
              <p className="mt-3 text-muted">Không bài nào trùng từ khóa.</p>
            )}
          </section>
        </>
      )}
      {/* câu tìm dài không khớp chủ đề nào thì danh sách trống chỉ gây rối */}
      {(!query || matchesTopic) && <TopicList key={q} topics={topics} initialQ={q} />}
    </main>
  );
}
