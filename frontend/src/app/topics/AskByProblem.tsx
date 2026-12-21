'use client';

import { useQuery } from '@tanstack/react-query';
import Image from 'next/image';
import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { findPosts, type FoundPost } from '@/api-requests/posts';
import { ResultsSkeleton } from '@/components/ui/ResultsSkeleton';
import { SmartFrame, SmartIconButton } from '@/components/ui/SmartSearchUI';
import { postToCard } from '@/lib/format';

const MIN_LENGTH = 3;

/** Hàng tiêu đề có nút tìm thông minh; kết quả hiện ngay bên dưới sau khi bấm. */
export function AskByProblem({ query, heading }: { query: string; heading: ReactNode }) {
  const [asked, setAsked] = useState(false);
  const ready = query.length >= MIN_LENGTH;
  const { data, error, isFetching, refetch } = useQuery({
    queryKey: ['post-find', query],
    queryFn: () => findPosts(query),
    enabled: asked && ready,
    retry: false,
  });
  const message = error?.message;

  return (
    <>
      <div className="mt-4 flex items-start justify-between gap-2">
        {heading}
        <SmartIconButton ready={ready} loading={isFetching} onClick={() => (asked ? refetch() : setAsked(true))} />
      </div>
      {asked && (
        <div className="mt-4">
          <SmartFrame onClose={() => setAsked(false)}>
            {isFetching && !data && <ResultsSkeleton />}
            {error && !isFetching && <p className="p-4 text-sm">{message ?? 'Không tìm được, bấm lại để thử.'}</p>}
            {data && !data.items.length && (
              <p className="p-4 text-sm">
                Blog chưa có bài giải quyết chuyện này. Bạn thử{' '}
                <Link href="/topics" className="font-semibold text-accent underline">
                  xem các chủ đề
                </Link>
                .
              </p>
            )}
            {data && data.items.length > 0 && (
              <>
                {!data.ai && <p className="px-4 pt-3 text-sm">AI đang bận, đây là các bài có thể liên quan.</p>}
                <ol className="divide-y divide-line">
                  {data.items.map((post, index) => (
                    <Answer key={post.id} post={post} best={data.ai && index === 0} />
                  ))}
                </ol>
              </>
            )}
          </SmartFrame>
        </div>
      )}
    </>
  );
}

function Answer({ post, best }: { post: FoundPost; best: boolean }) {
  const card = postToCard(post);

  return (
    <li className="group relative flex gap-3 px-4 py-3 transition hover:bg-card sm:gap-4">
      <div className="relative aspect-video w-32 shrink-0 self-start overflow-hidden rounded-lg bg-line ring-1 ring-line max-sm:hidden">
        <Image src={card.thumb} alt="" fill sizes="128px" className="object-cover" />
      </div>
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-2 text-xs text-muted">
          {best && <span className="rounded-full bg-accent px-2.5 py-0.5 font-semibold text-bg">Hợp nhất</span>}
          <span className="font-mono font-bold uppercase tracking-wider text-accent">{card.category}</span>
          <span>{card.minutes} phút đọc</span>
        </p>
        <h3 className="mt-1 text-base font-bold leading-snug">
          <Link href={card.href} className="after:absolute after:inset-0 group-hover:text-accent">
            {card.title}
          </Link>
        </h3>
        {post.reason && <p className="mt-1 text-sm text-muted">{post.reason}</p>}
        {post.heading && <p className="mt-1 text-xs text-muted">Mục liên quan: {post.heading}</p>}
      </div>
    </li>
  );
}
