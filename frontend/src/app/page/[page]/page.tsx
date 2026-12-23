import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { LatestGrid } from '@/app/_home/LatestGrid';
import { PostCard } from '@/components/post/PostCard';
import { PAGE_SIZE } from '@/config/constants';
import { getPosts } from '@/lib/api';
import { postToCard } from '@/lib/format';
import { pageMetadata } from '@/lib/seo';

type Props = { params: Promise<{ page: string }> };

// trang 1 là trang chủ
function pageNumber(value: string) {
  const page = Number(value);
  if (!Number.isInteger(page) || page < 2) notFound();
  return page;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = pageNumber((await params).page);
  return pageMetadata({
    title: `Bài viết mới nhất, trang ${page}`,
    description: `Các bài viết công nghệ trên blog, xếp từ mới tới cũ, trang ${page}.`,
    path: `/page/${page}`,
  });
}

export default async function OlderPostsPage({ params }: Props) {
  const page = pageNumber((await params).page);
  const offset = PAGE_SIZE.home + (page - 2) * PAGE_SIZE.homeMore;
  const { items, total } = await getPosts({ limit: PAGE_SIZE.homeMore, offset });
  // API hỏng thì báo lỗi, đừng để bot lập chỉ mục một trang rỗng
  if (total === 0) throw new Error('Không lấy được danh sách bài');
  if (items.length === 0) notFound();
  const posts = items.map(postToCard);

  return (
    <main id="main" className="max-w-7xl mx-auto px-4 pt-6 pb-16">
      <h1 className="font-display text-3xl font-extrabold tracking-tight">Bài viết, trang {page}</h1>
      <p className="mt-1 text-sm text-muted">
        <Link href="/" className="text-accent underline">
          Về bài mới nhất
        </Link>
      </p>
      <LatestGrid key={page} page={page} shown={posts.map((p) => p.href)} total={total}>
        {posts.map((p) => (
          <PostCard key={p.href} post={p} />
        ))}
      </LatestGrid>
    </main>
  );
}
