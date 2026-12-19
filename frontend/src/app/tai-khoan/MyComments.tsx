'use client';

import Link from 'next/link';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { useMyComments } from '@/hooks/useAccount';
import { useDeleteComment } from '@/hooks/useComments';
import { handleCopyClick, renderComment } from '@/lib/commentMarkdown';
import { toast } from '@/lib/toast';
import { formatDay } from './formatDay';

export function MyComments() {
  const { data: comments } = useMyComments();
  const deleteComment = useDeleteComment();
  const handleRemove = (id: number) =>
    deleteComment.mutate(id, { onSuccess: () => toast('Đã xóa bình luận'), onError: (e) => toast(e.message) });

  return (
    <section aria-label="Bình luận của tôi" className="mt-12">
      <h2 className="text-xl font-bold">Bình luận của tôi{comments?.length ? ` (${comments.length})` : ''}</h2>
      {comments?.length === 0 && <p className="mt-3 text-sm text-muted">Bạn chưa bình luận bài nào.</p>}
      <ul className="mt-2 divide-y divide-line">
        {comments?.map((c) => (
          <li key={c.id} className="py-3 text-sm">
            <div
              className={`cmt ${c.status === 'visible' ? '' : 'opacity-50'}`}
              onClick={handleCopyClick}
              dangerouslySetInnerHTML={{ __html: renderComment(c.body) }}
            />
            <p className="mt-1 text-xs text-muted">
              {formatDay(c.createdAt)} ·{' '}
              <Link href={`/${c.slug}#binh-luan`} className="hover:text-accent">
                {c.title}
              </Link>
              {c.status === 'pending' && <span className="ml-2 rounded bg-line px-1.5 py-0.5">Đang chờ duyệt</span>}
              {c.status === 'hidden' && <span className="ml-2 rounded bg-line px-1.5 py-0.5">Không được duyệt</span>}
              <span className="ml-3">
                <ConfirmButton
                  label="Xóa"
                  title="Xóa bình luận"
                  question="Bình luận sẽ bị xóa vĩnh viễn, không thể khôi phục."
                  onConfirm={() => handleRemove(c.id)}
                />
              </span>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
