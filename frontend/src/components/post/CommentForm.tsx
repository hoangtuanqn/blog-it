'use client';

import { useState } from 'react';
import { CommentEditor } from '@/components/post/CommentEditor';
import { useCreateComment } from '@/hooks/useComments';
import { toast } from '@/lib/toast';
import { track } from '@/lib/track';

type Props = { slug: string; parentId?: number; onDone?: () => void; autoFocus?: boolean; max: number };

export function CommentForm({ slug, parentId, onDone, autoFocus, max }: Props) {
  const [text, setText] = useState('');
  const createComment = useCreateComment(slug);
  const isSending = createComment.isPending;
  const isInvalid = !text.trim() || text.length > max;

  function submit() {
    if (isSending || isInvalid) return;
    createComment.mutate(
      { body: text, parentId },
      {
        onSuccess: () => {
          track('comment_submit', { post: slug });
          setText('');
          onDone?.();
        },
        onError: (err) => toast(err.message),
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
        onChange={setText}
        onSubmit={submit}
        max={max}
        autoFocus={autoFocus}
        placeholder={parentId ? 'Viết câu trả lời…' : 'Bạn nghĩ gì về bài viết? Có thể dán code trong khối ```'}
      />
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSending || isInvalid}
          aria-busy={isSending}
          className="rounded-full bg-accent px-5 py-2 text-sm font-semibold text-onacc transition hover:opacity-90"
        >
          {isSending ? 'Đang gửi…' : 'Gửi'}
        </button>
      </div>
    </form>
  );
}
