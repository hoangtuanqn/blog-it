'use client';

import { CommentForm } from '@/components/post/CommentForm';
import { CommentRow } from '@/components/post/CommentRow';
import { DEFAULT_COMMENT_MAX } from '@/config/constants';
import { useComments } from '@/hooks/useComments';
import { useMe } from '@/hooks/useMe';
import { openLogin } from '@/lib/auth';
import { handleCopyClick } from '@/lib/commentMarkdown';

function LoginPrompt() {
  return (
    <p className="rounded-xl border border-line bg-card px-4 py-3 text-sm text-muted">
      <button type="button" onClick={openLogin} className="font-semibold text-accent hover:underline">
        Đăng nhập
      </button>{' '}
      để bình luận và trả lời.
    </p>
  );
}

export function Comments({ slug }: { slug: string }) {
  const me = useMe();
  const { data } = useComments(slug);
  const items = data?.items ?? [];
  const total = data?.total ?? 0;
  const max = data?.max || DEFAULT_COMMENT_MAX;

  return (
    <section id="binh-luan" className="mt-12" onClick={handleCopyClick}>
      <h2 className="text-xl font-bold">Bình luận{total ? ` (${total})` : ''}</h2>
      <div className="mt-4">{me ? <CommentForm slug={slug} max={max} /> : me === null ? <LoginPrompt /> : null}</div>
      <ul className="mt-4 divide-y divide-line">
        {items.map((comment) => (
          <CommentRow key={comment.id} comment={comment} slug={slug} isSignedIn={!!me} canReply max={max} />
        ))}
      </ul>
      {!items.length && <p className="mt-4 text-sm text-muted">Chưa có bình luận nào.</p>}
    </section>
  );
}
