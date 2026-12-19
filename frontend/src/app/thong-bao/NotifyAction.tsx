'use client';

import Link from 'next/link';
import { useUnsubscribe } from '@/hooks/useAuthMutations';

/**
 * Trang đích của link "Hủy nhận" trong email: phải bấm nút (không tự chạy khi mở) để máy quét link của hộp thư không vô
 * tình hủy thay bạn.
 */
export function NotifyAction({ token }: { token: string }) {
  const unsubscribe = useUnsubscribe();
  const state = unsubscribe.isPending
    ? 'busy'
    : unsubscribe.isSuccess
      ? 'done'
      : unsubscribe.isError
        ? 'error'
        : 'idle';
  const run = () => unsubscribe.mutate(token);

  if (state === 'done') {
    return (
      <>
        <h1 className="font-display text-3xl font-extrabold">Đã hủy nhận email</h1>
        <p className="mt-3 text-muted">
          Mình sẽ không gửi email bài mới cho bạn nữa. Bật lại bất cứ lúc nào ở trang Tài khoản.
        </p>
        <Link href="/" className="mt-6 inline-block rounded-full bg-accent px-5 py-2 text-sm font-semibold text-onacc">
          Về trang chủ
        </Link>
      </>
    );
  }
  return (
    <>
      <h1 className="font-display text-3xl font-extrabold">Hủy nhận email bài mới</h1>
      <p className="mt-3 text-muted">Bấm nút để ngừng nhận email bài mới.</p>
      {state === 'error' && (
        <p role="alert" className="mt-3 text-red-600 dark:text-red-400">
          {unsubscribe.error?.message}
        </p>
      )}
      <button
        type="button"
        onClick={run}
        disabled={state === 'busy' || !token}
        aria-busy={state === 'busy'}
        className="mt-6 rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-onacc"
      >
        Hủy nhận email
      </button>
    </>
  );
}
