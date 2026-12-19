'use client';

import { useState } from 'react';
import { CommentEditor, type TextRange } from '@/components/post/CommentEditor';
import { useCreateComment } from '@/hooks/useComments';
import { toast } from '@/lib/toast';
import { track } from '@/lib/track';

type Props = { slug: string; parentId?: number; onDone?: () => void; autoFocus?: boolean; max: number };

export function CommentForm({ slug, parentId, onDone, autoFocus, max }: Props) {
  const [text, setText] = useState('');
  const createComment = useCreateComment(slug);
  const isSending = createComment.isPending;
  const isInvalid = !text.trim() || text.length > max;
  const [highlights, setHighlights] = useState<TextRange[]>([]);

  const [reviewWarning, setReviewWarning] = useState('');

  function changeText(value: string) {
    setText(value);
    setHighlights([]);
    setReviewWarning('');
  }

  // The server's indexes are into the trimmed body, so add back the leading whitespace.
  function showWordProblems(error: Error) {
    type Match = { word: string; start: number };
    const { banned, suspicious } = (error.cause ?? {}) as { banned?: Match[]; suspicious?: Match[] };
    const lead = text.length - text.trimStart().length;
    setHighlights(
      (banned ?? suspicious ?? []).map(({ word, start }) => ({
        start: start + lead,
        end: start + lead + word.length,
        doubtful: !banned,
      })),
    );
    setReviewWarning(suspicious ? error.message : '');
    if (!suspicious) toast(error.message);
  }

  // Pressing send again while the warning shows means "send it anyway".
  function submit() {
    if (isSending || isInvalid) return;
    createComment.mutate(
      { body: text, parentId, confirmReview: !!reviewWarning },
      {
        onSuccess: ({ data }) => {
          track('comment_submit', { post: slug });
          changeText('');
          if (data.pending) toast('Đã gửi. Bình luận sẽ hiện sau khi quản trị viên duyệt.');
          onDone?.();
        },
        onError: showWordProblems,
      },
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className="space-y-2"
    >
      <CommentEditor
        value={text}
        onChange={changeText}
        highlights={highlights}
        onSubmit={submit}
        max={max}
        autoFocus={autoFocus}
        placeholder={parentId ? 'Viết câu trả lời…' : 'Bạn nghĩ gì về bài viết? Có thể dán code trong khối ```'}
      />
      {reviewWarning && (
        <p role="alert" className="rounded-xl border border-amber-500 bg-amber-500/10 px-4 py-3 text-sm">
          {reviewWarning}
        </p>
      )}
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSending || isInvalid}
          aria-busy={isSending}
          className="rounded-full bg-accent px-5 py-2 text-sm font-semibold text-onacc transition hover:opacity-90"
        >
          {isSending ? 'Đang gửi…' : reviewWarning ? 'Vẫn gửi' : 'Gửi'}
        </button>
      </div>
    </form>
  );
}
