'use client';

import { useInfiniteQuery } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';
import { searchPosts } from '@/api-requests/posts';
import { PostCard } from '@/components/post/PostCard';
import { LoadMoreButton } from '@/components/ui/LoadMoreButton';
import { Skeleton } from '@/components/ui/Skeleton';
import { LOAD_MORE_MS, PAGE_SIZE } from '@/config/constants';
import { postToCard } from '@/lib/format';

type Props = { shown: string[]; total: number; children: ReactNode; page?: number };

export function LatestGrid({ shown, total, children, page = 1 }: Props) {
  // số bài đã nằm ở các trang trước trang này
  const skipped = page === 1 ? 0 : PAGE_SIZE.home + (page - 2) * PAGE_SIZE.homeMore;
  const start = skipped + shown.length;
  const [waiting, setWaiting] = useState(false);
  const { data, hasNextPage, fetchNextPage, isFetchingNextPage, isError } = useInfiniteQuery({
    queryKey: ['posts', 'home', start],
    queryFn: ({ pageParam }) => searchPosts({ limit: PAGE_SIZE.homeMore, offset: pageParam }),
    initialPageParam: start,
    getNextPageParam: (last, all) => {
      const offset = start + all.length * PAGE_SIZE.homeMore;
      return offset < last.total ? offset : undefined;
    },
    // trang đầu đã render ở server, chỉ gọi API khi người đọc bấm
    enabled: false,
  });

  const pages = data?.pages ?? [];
  // bản ISR có thể cũ hơn API: bài mới đăng đẩy offset lệch, lọc để không lặp thẻ
  const more = pages
    .flatMap((p) => p.items)
    .map(postToCard)
    .filter((p) => !shown.includes(p.href));
  const latestTotal = pages.at(-1)?.total ?? total;
  const left = latestTotal - start - more.length;
  const loading = waiting || isFetchingNextPage;

  async function loadMore() {
    setWaiting(true);
    await new Promise((done) => setTimeout(done, LOAD_MORE_MS));
    await fetchNextPage();
    setWaiting(false);
  }

  return (
    <>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10 mt-8">
        {children}
        {more.map((p) => (
          <PostCard key={p.href} post={p} />
        ))}
        {loading &&
          Array.from({ length: Math.min(3, left) }, (_, i) => (
            <div key={i} aria-hidden="true">
              <Skeleton className="aspect-video w-full rounded-2xl" />
              <Skeleton className="mt-4 h-5 w-full" />
              <Skeleton className="mt-2 h-5 w-2/3" />
              <Skeleton className="mt-3 h-3 w-1/3" />
            </div>
          ))}
      </div>
      {(data ? hasNextPage : total > start) && (
        <LoadMoreButton
          href={`/page/${page + 1 + pages.length}`}
          left={left}
          loading={loading}
          failed={isError}
          onClick={() => void loadMore()}
        />
      )}
    </>
  );
}
