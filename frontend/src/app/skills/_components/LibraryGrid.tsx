'use client';

import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { Skeleton } from '@/components/ui/Skeleton';
import { LOAD_MORE_MS } from '@/config/constants';
import { fetchLibrary, type LibraryFilters } from '@/api-requests/library';
import type { LibraryList } from '@/lib/types';
import { ItemCard } from './ItemCard';

const PRELOAD_MARGIN = '800px';

export function LibraryGrid({ filters, first }: { filters: LibraryFilters; first: LibraryList }) {
  const client = useQueryClient();
  const button = useRef<HTMLButtonElement>(null);
  const page = (n: number) => ({ queryKey: ['library', 'page', filters, n], queryFn: () => fetchLibrary(filters, n) });

  const { data, hasNextPage, fetchNextPage, isFetchingNextPage, isFetchNextPageError } = useInfiniteQuery({
    queryKey: ['library', 'list', filters],
    queryFn: ({ pageParam }) => client.fetchQuery(page(pageParam)),
    initialPageParam: 1,
    initialData: { pages: [first], pageParams: [1] },
    getNextPageParam: (last, all) => (all.length * last.perPage < last.total ? all.length + 1 : undefined),
  });
  const next = data.pages.length + 1;
  const [waiting, setWaiting] = useState(false);
  const loading = waiting || isFetchingNextPage;

  async function loadMore() {
    setWaiting(true);
    await new Promise((done) => setTimeout(done, LOAD_MORE_MS));
    await fetchNextPage();
    setWaiting(false);
  }

  // tải sẵn trang kế khi nút sắp lọt vào màn hình, để bấm là hiện ngay
  useEffect(() => {
    const el = button.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) void client.prefetchQuery(page(next));
      },
      { rootMargin: PRELOAD_MARGIN },
    );
    observer.observe(el);
    return () => observer.disconnect();
  });

  const items = data.pages.flatMap((p) => p.items);
  const left = first.total - items.length;

  return (
    <>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <ItemCard key={item.slug} item={item} />
        ))}
        {loading &&
          Array.from({ length: Math.min(3, left) }, (_, i) => (
            <li key={i} aria-hidden="true" className="overflow-hidden rounded-xl border border-line">
              <Skeleton className="aspect-[2/1] w-full rounded-none" />
              <div className="space-y-3 p-3.5">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-2/3" />
              </div>
            </li>
          ))}
      </ul>
      {hasNextPage && (
        <div className="mt-8 text-center">
          <button
            ref={button}
            type="button"
            disabled={loading}
            onClick={() => void loadMore()}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-field px-6 text-sm font-semibold hover:border-accent hover:text-accent disabled:cursor-wait disabled:opacity-60"
          >
            {loading && (
              <span
                aria-hidden="true"
                className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none"
              />
            )}
            {loading ? 'Đang tải…' : `Tải thêm (còn ${left.toLocaleString('vi-VN')})`}
          </button>
          <p role="status" className="mt-2 text-sm text-muted">
            {isFetchNextPageError && 'Không tải được, bấm lại để thử.'}
          </p>
        </div>
      )}
    </>
  );
}
