'use client';

import { CommentEditor } from '@/components/post/CommentEditor';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { DEFAULT_COMMENT_MAX } from '@/config/constants';
import { useComments, useCreateComment, useDeleteComment, useReportComment } from '@/hooks/useComments';
import { useMe } from '@/hooks/useMe';
import { openLogin } from '@/lib/auth';
import { handleCopyClick, renderComment } from '@/lib/commentMarkdown';
import { toast } from '@/lib/toast';
import { track } from '@/lib/track';
import type { CommentItem } from '@/lib/types';
import { useState } from 'react';

type FormProps = { slug: string; parentId?: number; onDone?: () => void; autoFocus?: boolean; max: number };

function Form({ slug, parentId, onDone, autoFocus, max }: FormProps) {
  const [text, setText] = useState('');
  const create = useCreateComment(slug);
  const busy = create.isPending;
  const invalid = !text.trim() || text.length > max;

  function submit() {
    if (busy || invalid) return;
    create.mutate(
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
          disabled={busy || invalid}
          aria-busy={busy}
          className="rounded-full bg-accent px-5 py-2 text-sm font-semibold text-onacc transition hover:opacity-90"
        >
          {busy ? 'Đang gửi…' : 'Gửi'}
        </button>
      </div>
    </form>
  );
}

type RowProps = { c: CommentItem; slug: string; signedIn: boolean; canReply: boolean; max: number };

function Row({ c, slug, signedIn, canReply, max }: RowProps) {
  const [replying, setReplying] = useState(false);
  const remove = useDeleteComment();
  const report = useReportComment();
  const notify = (ok: string) => ({ onSuccess: () => toast(ok), onError: (e: Error) => toast(e.message) });
  const deleteQuestion = c.replies?.length
    ? `Bình luận này có ${c.replies.length} trả lời, tất cả sẽ bị xóa cùng. Không thể khôi phục.`
    : 'Bình luận sẽ bị xóa vĩnh viễn, không thể khôi phục.';

  return (
    <li className="py-4">
      <div className="flex gap-3">
        {c.author.picture ? (
          <img src={c.author.picture} alt="" referrerPolicy="no-referrer" className="w-8 h-8 rounded-full shrink-0" />
        ) : (
          <span className="w-8 h-8 rounded-full bg-card shrink-0" />
        )}
        <div className="min-w-0 flex-1">
          <p className="text-sm">
            <strong>{c.author.name}</strong>{' '}
            <span className="text-muted text-xs">{c.createdAt.slice(0, 10).split('-').reverse().join('/')}</span>
          </p>
          <div className="cmt mt-1 text-sm" dangerouslySetInnerHTML={{ __html: renderComment(c.body) }} />
          {signedIn && (
            <div className="mt-2 flex gap-4 text-xs text-muted">
              {canReply && (
                <button type="button" onClick={() => setReplying(!replying)} className="hover:text-accent">
                  Trả lời
                </button>
              )}
              {c.mine ? (
                <ConfirmButton
                  label="Xóa"
                  title="Xóa bình luận"
                  question={deleteQuestion}
                  onConfirm={() => remove.mutate(c.id, notify('Đã xóa bình luận'))}
                />
              ) : (
                <ConfirmButton
                  label="Báo cáo"
                  title="Báo cáo bình luận"
                  question="Quản trị viên sẽ xem xét bình luận này."
                  confirmLabel="Báo cáo"
                  danger={false}
                  onConfirm={() => report.mutate(c.id, notify('Đã gửi báo cáo'))}
                />
              )}
            </div>
          )}
          {replying && (
            <div className="mt-3">
              <Form slug={slug} parentId={c.id} autoFocus max={max} onDone={() => setReplying(false)} />
            </div>
          )}
          {!!c.replies?.length && (
            <ul className="mt-2 border-l border-line pl-4">
              {c.replies.map((r) => (
                <Row key={r.id} c={r} slug={slug} signedIn={signedIn} canReply={false} max={max} />
              ))}
            </ul>
          )}
        </div>
      </div>
    </li>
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
      <div className="mt-4">
        {me ? (
          <Form slug={slug} max={max} />
        ) : me === null ? (
          <p className="rounded-xl border border-line bg-card px-4 py-3 text-sm text-muted">
            <button type="button" onClick={openLogin} className="font-semibold text-accent hover:underline">
              Đăng nhập
            </button>{' '}
            để bình luận và trả lời.
          </p>
        ) : null}
      </div>
      <ul className="mt-4 divide-y divide-line">
        {items.map((c) => (
          <Row key={c.id} c={c} slug={slug} signedIn={!!me} canReply max={max} />
        ))}
      </ul>
      {!items.length && <p className="mt-4 text-sm text-muted">Chưa có bình luận nào.</p>}
    </section>
  );
}
