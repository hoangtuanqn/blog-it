'use client';

import { useState } from 'react';
import { CommentForm } from '@/components/post/CommentForm';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { useDeleteComment, useReportComment } from '@/hooks/useComments';
import { renderComment } from '@/lib/commentMarkdown';
import { toast } from '@/lib/toast';
import type { CommentItem } from '@/lib/types';

type Props = { comment: CommentItem; slug: string; isSignedIn: boolean; canReply: boolean; max: number };

const toDisplayDate = (iso: string) => iso.slice(0, 10).split('-').reverse().join('/');

const toastResult = (successMessage: string) => ({
  onSuccess: () => toast(successMessage),
  onError: (e: Error) => toast(e.message),
});

function buildDeleteQuestion(replyCount: number) {
  return replyCount
    ? `Bình luận này có ${replyCount} trả lời, tất cả sẽ bị xóa cùng. Không thể khôi phục.`
    : 'Bình luận sẽ bị xóa vĩnh viễn, không thể khôi phục.';
}

export function CommentRow({ comment, slug, isSignedIn, canReply, max }: Props) {
  const [isReplying, setIsReplying] = useState(false);
  const deleteComment = useDeleteComment();
  const reportComment = useReportComment();

  return (
    <li className="py-4">
      <div className="flex gap-3">
        {comment.author.picture ? (
          <img
            src={comment.author.picture}
            alt=""
            referrerPolicy="no-referrer"
            className="w-8 h-8 rounded-full shrink-0"
          />
        ) : (
          <span className="w-8 h-8 rounded-full bg-card shrink-0" />
        )}
        <div className="min-w-0 flex-1">
          <p className="text-sm">
            <strong>{comment.author.name}</strong>{' '}
            <span className="text-muted text-xs">{toDisplayDate(comment.createdAt)}</span>
          </p>
          <div className="cmt mt-1 text-sm" dangerouslySetInnerHTML={{ __html: renderComment(comment.body) }} />
          {isSignedIn && (
            <div className="mt-2 flex gap-4 text-xs text-muted">
              {canReply && (
                <button type="button" onClick={() => setIsReplying(!isReplying)} className="hover:text-accent">
                  Trả lời
                </button>
              )}
              {comment.mine ? (
                <ConfirmButton
                  label="Xóa"
                  title="Xóa bình luận"
                  question={buildDeleteQuestion(comment.replies?.length ?? 0)}
                  onConfirm={() => deleteComment.mutate(comment.id, toastResult('Đã xóa bình luận'))}
                />
              ) : (
                <ConfirmButton
                  label="Báo cáo"
                  title="Báo cáo bình luận"
                  question="Quản trị viên sẽ xem xét bình luận này."
                  confirmLabel="Báo cáo"
                  danger={false}
                  onConfirm={() => reportComment.mutate(comment.id, toastResult('Đã gửi báo cáo'))}
                />
              )}
            </div>
          )}
          {isReplying && (
            <div className="mt-3">
              <CommentForm slug={slug} parentId={comment.id} autoFocus max={max} onDone={() => setIsReplying(false)} />
            </div>
          )}
          {!!comment.replies?.length && (
            <ul className="mt-2 border-l border-line pl-4">
              {comment.replies.map((reply) => (
                <CommentRow
                  key={reply.id}
                  comment={reply}
                  slug={slug}
                  isSignedIn={isSignedIn}
                  canReply={false}
                  max={max}
                />
              ))}
            </ul>
          )}
        </div>
      </div>
    </li>
  );
}
