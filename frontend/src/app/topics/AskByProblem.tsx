'use client';

import { useQuery } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { findPosts, type FoundPost } from '@/api-requests/posts';
import { Skeleton } from '@/components/ui/Skeleton';
import { postToCard } from '@/lib/format';

export function AskByProblem({ query }: { query: string }) {
  const [asked, setAsked] = useState(false);
  const { data, error, isFetching, refetch } = useQuery({
    queryKey: ['post-find', query],
    queryFn: () => findPosts(query),
    enabled: asked,
    retry: false,
  });
  const message = isAxiosError<{ error?: string }>(error) ? error.response?.data.error : undefined;

  return (
    <section aria-labelledby="ask-title" className="mt-8 overflow-hidden rounded-2xl border border-line bg-card">
      <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex gap-4">
          <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full bg-accent text-bg">
            <svg viewBox="0 0 24 24" className="size-6 fill-current">
              <path d="M11 3l1.9 5.6L18.5 10.5l-5.6 1.9L11 18l-1.9-5.6L3.5 10.5l5.6-1.9L11 3zm7 11l.9 2.6 2.6.9-2.6.9L18 21l-.9-2.6-2.6-.9 2.6-.9L18 14z" />
            </svg>
          </span>
          <div>
            <h2 id="ask-title" className="font-display text-xl font-bold">
              Hỏi theo vấn đề của bạn
            </h2>
            <p className="mt-1 text-sm text-muted">
              AI đọc câu bạn gõ như một chuyện đang gặp, rồi chọn bài giúp được và nói vì sao.
            </p>
          </div>
        </div>
        {!data && (
          <button
            type="button"
            disabled={isFetching}
            onClick={() => (asked ? refetch() : setAsked(true))}
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-accent px-6 text-sm font-semibold text-bg transition hover:opacity-90 disabled:cursor-wait disabled:opacity-70"
          >
            {isFetching && (
              <span
                aria-hidden="true"
                className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none"
              />
            )}
            {isFetching ? 'Đang đọc bài…' : 'Hỏi AI'}
          </button>
        )}
      </div>

      <div role="status">
        {isFetching && !data && (
          <div className="space-y-4 border-t border-line bg-bg p-5 sm:p-6">
            {[0, 1].map((i) => (
              <div key={i} className="flex gap-4">
                <Skeleton className="aspect-video w-24 shrink-0 sm:w-44" />
                <div className="flex-1 space-y-3">
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                </div>
              </div>
            ))}
          </div>
        )}
        {error && !isFetching && (
          <p className="border-t border-line bg-bg p-5 text-sm sm:px-6">
            {message ?? 'Không tìm được, bấm lại để thử.'}
          </p>
        )}
        {data && !data.items.length && (
          <p className="border-t border-line bg-bg p-5 text-sm sm:px-6">
            Blog chưa có bài giải quyết chuyện này. Bạn thử{' '}
            <Link href="/topics" className="font-semibold text-accent underline">
              xem các chủ đề
            </Link>
            .
          </p>
        )}
        {data && data.items.length > 0 && (
          <div className="border-t border-line bg-bg">
            {!data.ai && <p className="px-5 pt-4 text-sm sm:px-6">AI đang bận, đây là các bài có thể liên quan.</p>}
            <ol className="divide-y divide-line">
              {data.items.map((post, index) => (
                <Answer key={post.id} post={post} best={data.ai && index === 0} />
              ))}
            </ol>
          </div>
        )}
      </div>
    </section>
  );
}

function Answer({ post, best }: { post: FoundPost; best: boolean }) {
  const card = postToCard(post);

  return (
    <li className="group relative flex flex-col gap-3 p-5 transition hover:bg-card sm:flex-row sm:gap-5 sm:px-6">
      <div className="relative aspect-video w-full shrink-0 self-start overflow-hidden rounded-xl bg-line ring-1 ring-line sm:w-48">
        <Image src={card.thumb} alt="" fill sizes="(min-width:640px) 192px, 100vw" className="object-cover" />
      </div>
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-2 text-xs text-muted">
          {best && <span className="rounded-full bg-accent px-2.5 py-0.5 font-semibold text-bg">Hợp nhất</span>}
          <span className="font-mono font-bold uppercase tracking-wider text-accent">{card.category}</span>
          <span>{card.minutes} phút đọc</span>
        </p>
        <h3 className="mt-1.5 text-lg font-bold leading-snug">
          <Link href={card.href} className="after:absolute after:inset-0 group-hover:text-accent">
            {card.title}
          </Link>
        </h3>
        {post.reason && <p className="mt-2 border-l-2 border-accent pl-3 text-sm text-muted">{post.reason}</p>}
        {post.heading && <p className="mt-2 text-xs text-muted">Mục liên quan: {post.heading}</p>}
      </div>
    </li>
  );
}
