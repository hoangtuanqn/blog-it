'use client';

import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { LoadMoreButton } from '@/components/ui/LoadMoreButton';
import { Skeleton } from '@/components/ui/Skeleton';
import { LOAD_MORE_MS } from '@/config/constants';
import { fetchRepos, type RepoFilters } from '@/api-requests/repos';
import type { RepoList } from '@/lib/types';
import { RepoCard } from './RepoCard';

const PRELOAD_MARGIN = '800px';

type Props = { filters: RepoFilters; first: RepoList; start: number };

export function RepoGrid({ filters, first, start }: Props) {
  const client = useQueryClient();
  const button = useRef<HTMLAnchorElement>(null);
  const page = (n: number) => ({ queryKey: ['repos', 'page', filters, n], queryFn: () => fetchRepos(filters, n) });

  const { data, hasNextPage, fetchNextPage, isFetchingNextPage, isFetchNextPageError } = useInfiniteQuery({
    queryKey: ['repos', 'list', filters, start],
    queryFn: ({ pageParam }) => client.fetchQuery(page(pageParam)),
    initialPageParam: start,
    initialData: { pages: [first], pageParams: [start] },
    getNextPageParam: (last, _, lastPage) => (lastPage * last.perPage < last.total ? lastPage + 1 : undefined),
  });
  const next = start + data.pages.length;
  const query = Object.entries({ ...filters, page: String(next) }).filter(([, v]) => v);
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
  const left = first.total - (start - 1) * first.perPage - items.length;

  return (
    <>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((repo) => (
          <RepoCard key={repo.name} repo={repo} />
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
        <LoadMoreButton
          ref={button}
          href={`/kho-repo?${new URLSearchParams(query)}`}
          left={left}
          loading={loading}
          failed={isFetchNextPageError}
          onClick={() => void loadMore()}
        />
      )}
    </>
  );
}
