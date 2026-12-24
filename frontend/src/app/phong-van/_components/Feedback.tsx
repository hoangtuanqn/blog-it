'use client';

import { useMutation } from '@tanstack/react-query';
import { type FormEvent, type ReactNode, useEffect, useRef, useState } from 'react';
import { sendFeedback } from '@/api-requests/interview';
import { FEEDBACK_MAX, FEEDBACK_REASONS } from '@/config/constants';

const FIELD =
  'mt-1 block w-full rounded-xl border border-field bg-transparent px-3 py-2 font-normal focus:border-accent';
const SUBMIT =
  'min-h-11 rounded-full bg-accent px-6 text-sm font-semibold text-onacc hover:opacity-90 disabled:opacity-50';

type Target = { sessionId: string; label: string };

/** Nút mở hộp báo lỗi; `questionId` 0 là lỗi của cả buổi. */
export function ReportButton(
  props: Target & { questionId?: number; className: string; onOpen?: () => void; children: ReactNode },
) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        title="Báo lỗi"
        className={props.className}
        onClick={() => {
          props.onOpen?.();
          setOpen(true);
        }}
      >
        {props.children}
      </button>
      {open && <ReportDialog {...props} onClose={() => setOpen(false)} />}
    </>
  );
}

function ReportDialog({
  sessionId,
  label,
  questionId,
  onClose,
}: Target & { questionId?: number; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [reason, setReason] = useState('');
  const send = useMutation({ mutationFn: sendFeedback });
  useEffect(() => {
    if (ref.current && !ref.current.open) ref.current.showModal();
  }, []);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const message = String(new FormData(event.currentTarget).get('message'));
    send.mutate({ kind: 'report', sessionId, label, questionId, reason, message });
  };

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby="report-title"
      className="m-auto max-h-[92dvh] w-[min(92vw,26rem)] overflow-y-auto rounded-2xl border border-line bg-bg p-6 text-left text-fg shadow-2xl backdrop:bg-black/60"
    >
      <h2 id="report-title" className="font-display text-lg font-bold">
        Báo lỗi
      </h2>
      {send.isSuccess ? (
        <>
          <p role="status" className="mt-3 text-sm">
            Đã nhận báo lỗi của bạn. Mình sẽ xem và xử lý.
          </p>
          <button type="button" autoFocus onClick={onClose} className={`mt-5 ${SUBMIT}`}>
            Đóng
          </button>
        </>
      ) : (
        <form onSubmit={submit} className="mt-3 text-sm">
          <fieldset>
            <legend className="font-semibold">Bạn gặp lỗi gì?</legend>
            {Object.entries(FEEDBACK_REASONS).map(([value, text]) => (
              <label key={value} className="flex min-h-11 cursor-pointer items-center gap-3">
                <input
                  type="radio"
                  name="reason"
                  value={value}
                  required
                  checked={reason === value}
                  onChange={() => setReason(value)}
                  className="h-5 w-5 accent-[rgb(var(--accent))]"
                />
                {text}
              </label>
            ))}
          </fieldset>
          <label className="mt-2 block font-semibold">
            Mô tả thêm {reason !== 'other' && <span className="font-normal text-muted">(không bắt buộc)</span>}
            <textarea
              name="message"
              required={reason === 'other'}
              maxLength={FEEDBACK_MAX}
              className={`min-h-24 ${FIELD}`}
            />
          </label>
          {send.isError && (
            <p role="alert" className="mt-2 font-semibold text-rose-700 dark:text-rose-400">
              {send.error.message}
            </p>
          )}
          <div className="mt-4 flex justify-end gap-3">
            <button type="button" onClick={onClose} className="min-h-11 rounded-full border border-line px-5">
              Hủy
            </button>
            <button type="submit" disabled={send.isPending} className={SUBMIT}>
              {send.isPending ? 'Đang gửi...' : 'Gửi báo lỗi'}
            </button>
          </div>
        </form>
      )}
    </dialog>
  );
}

/** Đánh giá sau buổi phỏng vấn; gửi lại trong cùng buổi là sửa đánh giá cũ. */
export function ReviewForm({ sessionId, label, score }: Target & { score: number }) {
  const [rating, setRating] = useState(0);
  const send = useMutation({ mutationFn: sendFeedback });

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const message = String(new FormData(event.currentTarget).get('message'));
    send.mutate({ kind: 'review', sessionId, label, rating, score, message });
  };

  return (
    <form onSubmit={submit} className="mb-4 rounded-3xl bg-bg p-5 text-left text-fg">
      <fieldset>
        <legend className="font-display text-lg font-bold">Buổi phỏng vấn này thế nào?</legend>
        <div className="mt-1 flex">
          {[1, 2, 3, 4, 5].map((star) => (
            <label key={star} className="grid h-11 w-11 cursor-pointer place-items-center text-3xl">
              <input
                type="radio"
                name="rating"
                value={star}
                required
                checked={rating === star}
                onChange={() => setRating(star)}
                className="peer sr-only"
              />
              <span
                aria-hidden="true"
                className={`rounded-md peer-focus-visible:outline-2 peer-focus-visible:outline-accent ${star <= rating ? 'text-amber-500' : 'text-muted'}`}
              >
                {star <= rating ? '★' : '☆'}
              </span>
              <span className="sr-only">{star} sao</span>
            </label>
          ))}
        </div>
      </fieldset>
      <label className="mt-2 block text-sm font-semibold">
        Góp ý <span className="font-normal text-muted">(không bắt buộc)</span>
        <textarea name="message" maxLength={FEEDBACK_MAX} className={`min-h-20 ${FIELD}`} />
      </label>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button type="submit" disabled={send.isPending} className={SUBMIT}>
          {send.isPending ? 'Đang gửi...' : send.isSuccess ? 'Cập nhật đánh giá' : 'Gửi đánh giá'}
        </button>
        <p role="status" className="text-sm font-semibold">
          {send.isSuccess && 'Cảm ơn bạn đã đánh giá.'}
          {send.isError && send.error.message}
        </p>
      </div>
    </form>
  );
}
