'use client';

import { useQuery } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import Link from 'next/link';
import { useState } from 'react';
import { findPosts } from '@/api-requests/posts';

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
    <div className="mt-6 rounded-xl border border-line bg-card p-4">
      <p className="text-sm text-muted">
        Chưa đúng ý? AI có thể đọc “{query}” như một vấn đề bạn đang gặp và chọn bài giúp được.
      </p>
      {!data && (
        <button
          type="button"
          disabled={isFetching}
          onClick={() => (asked ? refetch() : setAsked(true))}
          className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-full border border-field px-6 text-sm font-semibold hover:border-accent hover:text-accent disabled:cursor-wait disabled:opacity-60"
        >
          {isFetching && (
            <span
              aria-hidden="true"
              className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none"
            />
          )}
          {isFetching ? 'Đang tìm…' : 'Tìm theo vấn đề của bạn'}
        </button>
      )}
      <div role="status">
        {error && !isFetching && <p className="mt-2 text-sm">{message ?? 'Không tìm được, bấm lại để thử.'}</p>}
        {data && !data.items.length && (
          <p className="mt-3 text-sm">Blog chưa có bài giải quyết chuyện này. Bạn thử chọn một chủ đề bên dưới.</p>
        )}
        {data && data.items.length > 0 && (
          <ul className="mt-3 space-y-3">
            {!data.ai && <li className="text-sm">AI đang bận, đây là các bài có thể liên quan.</li>}
            {data.items.map((post) => (
              <li key={post.id}>
                <Link href={`/${post.slug}`} className="font-semibold hover:text-accent">
                  {post.title}
                </Link>
                <p className="text-sm text-muted">
                  {post.reason || (post.heading && `Mục liên quan: ${post.heading}`)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
