'use client';

import { CommentForm } from '@/components/post/CommentForm';
import { CommentLoginGate } from '@/components/post/CommentLoginGate';
import { CommentRow } from '@/components/post/CommentRow';
import { DEFAULT_COMMENT_MAX } from '@/config/constants';
import { useComments } from '@/hooks/useComments';
import { useMe } from '@/hooks/useMe';
import { handleCopyClick } from '@/lib/commentMarkdown';

export function Comments({ slug }: { slug: string }) {
  const me = useMe();
  const { data } = useComments(slug);
  const items = data?.items ?? [];
  const total = data?.total ?? 0;
  const max = data?.max || DEFAULT_COMMENT_MAX;

  return (
    <section id="binh-luan" className="mt-12" onClick={handleCopyClick}>
      <h2 className="text-xl font-bold">Bình luận{total ? ` (${total})` : ''}</h2>
      <div className="mt-4">
        {me ? <CommentForm slug={slug} max={max} /> : me === null ? <CommentLoginGate slug={slug} max={max} /> : null}
      </div>
      <ul className="mt-4 divide-y divide-line">
        {items.map((comment) => (
          <CommentRow key={comment.id} comment={comment} slug={slug} isSignedIn={!!me} canReply max={max} />
        ))}
      </ul>
      {!items.length && (
        <div className="mt-6 flex items-center justify-center gap-4 text-muted">
          <svg
            width="48"
            height="48"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="shrink-0 opacity-50"
            aria-hidden="true"
          >
            <path d="M8 6V3h14v11h-2v3l-3-3M2 7h14v11H9l-4 4v-4H2zM5 11h8M5 14h8" />
          </svg>
          <p className="max-w-[16rem]">Hãy là người đầu tiên bình luận trong bài.</p>
        </div>
      )}
    </section>
  );
}
