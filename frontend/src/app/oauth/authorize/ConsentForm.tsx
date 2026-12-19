'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useMutation, useQuery } from '@tanstack/react-query';
import { fetchConsentContext, submitConsent, type AuthorizeParams } from '@/api-requests/oauth';
import { LinesSkeleton } from '@/components/ui/Skeleton';

const buttonClass =
  'min-h-11 rounded-lg px-4 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50';

export function ConsentForm() {
  const search = useSearchParams();
  const params: AuthorizeParams = Object.fromEntries(search.entries());
  const [declined, setDeclined] = useState<Set<string>>(new Set());

  const context = useQuery({
    queryKey: ['oauth-consent', search.toString()],
    queryFn: () => fetchConsentContext(params),
    retry: false,
  });
  const decide = useMutation({
    mutationFn: (approved: string[]) => submitConsent(params, approved),
    onSuccess: (redirect) => {
      const { protocol, hostname } = new URL(redirect);
      const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(hostname);
      if (protocol === 'https:' || (protocol === 'http:' && loopback)) window.location.assign(redirect);
    },
  });

  if (context.isPending) return <LinesSkeleton />;

  if (context.error) {
    const code = context.error.message;
    if (code === 'login_required') {
      const next = `/oauth/authorize?${search.toString()}`;
      return (
        <section className="rounded-xl border border-line bg-card p-5">
          <h1 className="font-display text-xl font-bold">Đăng nhập để tiếp tục</h1>
          <p className="mt-2 text-sm text-muted">
            Một ứng dụng đang xin quyền truy cập tài khoản của bạn trên Tuấn IT.
          </p>
          <Link
            href={`/dang-nhap?next=${encodeURIComponent(next)}`}
            className={`${buttonClass} mt-4 inline-block bg-accent text-onacc`}
          >
            Đăng nhập
          </Link>
        </section>
      );
    }
    return (
      <section className="rounded-xl border border-line bg-card p-5" role="alert">
        <h1 className="font-display text-xl font-bold">Không thể cấp quyền</h1>
        <p className="mt-2 text-sm text-muted">
          {code === 'verification_required'
            ? 'Hãy xác minh email của tài khoản trước khi cấp quyền cho ứng dụng.'
            : 'Yêu cầu từ ứng dụng không hợp lệ hoặc đã hết hạn. Hãy quay lại ứng dụng và thử lại.'}
        </p>
      </section>
    );
  }

  const { client, scopes, user } = context.data;
  const approved = scopes.filter((scope) => !declined.has(scope.id)).map((scope) => scope.id);
  const toggle = (id: string) =>
    setDeclined((current) => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  return (
    <section className="rounded-xl border border-line bg-card p-5">
      <h1 className="font-display text-xl font-bold">Cấp quyền cho ứng dụng</h1>
      <p className="mt-3 text-sm">
        <strong>{client.name}</strong> muốn truy cập tài khoản <strong>{user.email}</strong>.
      </p>
      <p className="mt-2 rounded-lg bg-bg px-3 py-2 text-xs text-muted">
        Tên ứng dụng do chính ứng dụng tự khai, chưa được xác minh. Sau khi bạn đồng ý, kết quả sẽ được gửi tới{' '}
        <strong className="text-fg">{client.redirectHost}</strong>. Chỉ tiếp tục nếu bạn nhận ra địa chỉ này.
      </p>
      <fieldset className="mt-4 space-y-2">
        <legend className="text-sm font-semibold">Quyền được yêu cầu (chỉ đọc)</legend>
        {scopes.map((scope) => (
          <label key={scope.id} className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
            <input
              type="checkbox"
              checked={!declined.has(scope.id)}
              onChange={() => toggle(scope.id)}
              className="h-4 w-4 accent-[var(--accent)]"
            />
            {scope.description}
          </label>
        ))}
      </fieldset>
      {decide.error && (
        <p role="alert" className="mt-3 text-sm text-red-600 dark:text-red-400">
          Có lỗi, thử lại sau
        </p>
      )}
      <div className="mt-5 flex gap-3">
        <button
          type="button"
          autoFocus
          disabled={decide.isPending}
          onClick={() => decide.mutate([])}
          className={`${buttonClass} border border-line hover:bg-bg`}
        >
          Từ chối
        </button>
        <button
          type="button"
          disabled={decide.isPending || approved.length === 0}
          onClick={() => decide.mutate(approved)}
          className={`${buttonClass} bg-accent text-onacc hover:opacity-90`}
        >
          Cho phép
        </button>
      </div>
      <p className="mt-4 text-xs text-muted">
        Mã truy cập hết hạn sau 1 giờ; quyền tự hết hiệu lực sau 30 ngày nếu ứng dụng không gia hạn.
      </p>
    </section>
  );
}
