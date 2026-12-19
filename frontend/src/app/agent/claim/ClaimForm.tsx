'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useMutation } from '@tanstack/react-query';
import { completeClaim, fetchClaimContext } from '@/api-requests/agentClaim';

const buttonClass =
  'min-h-11 rounded-lg px-4 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50';
const NEXT_PATH = '/agent/claim';

const errorText = (code: string) => {
  if (code === 'code_not_found') {
    return 'Mã không đúng, đã hết hạn, hoặc được tạo cho một email khác với tài khoản đang đăng nhập.';
  }
  if (code === 'verification_required') return 'Hãy xác minh email của tài khoản trước.';
  return 'Có lỗi, thử lại sau.';
};

export function ClaimForm() {
  const [code, setCode] = useState('');
  const lookup = useMutation({ mutationFn: fetchClaimContext });
  const decide = useMutation({ mutationFn: (approved: string[]) => completeClaim(code, approved) });
  const [approvedAnswer, setApprovedAnswer] = useState<boolean | null>(null);

  const submitCode = (event: FormEvent) => {
    event.preventDefault();
    lookup.mutate(code);
  };
  const answer = (approved: string[]) => decide.mutate(approved, { onSuccess: (done) => setApprovedAnswer(done) });

  if (approvedAnswer !== null) {
    return (
      <section className="rounded-xl border border-line bg-card p-5">
        <h1 className="font-display text-xl font-bold">{approvedAnswer ? 'Đã cho phép agent' : 'Đã từ chối'}</h1>
        <p className="mt-2 text-sm text-muted">
          {approvedAnswer
            ? 'Bạn có thể quay lại agent. Nó sẽ nhận quyền đọc bài đã lưu trong vài giây.'
            : 'Agent sẽ không nhận được quyền nào.'}
        </p>
      </section>
    );
  }

  const loginRequired = lookup.error?.message === 'login_required';
  if (loginRequired) {
    return (
      <section className="rounded-xl border border-line bg-card p-5">
        <h1 className="font-display text-xl font-bold">Đăng nhập để tiếp tục</h1>
        <p className="mt-2 text-sm text-muted">Hãy đăng nhập bằng đúng email mà agent đã khai, sau đó nhập lại mã.</p>
        <Link
          href={`/dang-nhap?next=${encodeURIComponent(NEXT_PATH)}`}
          className={`${buttonClass} mt-4 inline-block bg-accent text-onacc`}
        >
          Đăng nhập
        </Link>
      </section>
    );
  }

  if (!lookup.data) {
    return (
      <form onSubmit={submitCode} className="rounded-xl border border-line bg-card p-5">
        <h1 className="font-display text-xl font-bold">Xác nhận agent</h1>
        <p className="mt-2 text-sm text-muted">Nhập mã 6 số mà agent hiển thị cho bạn.</p>
        <p className="mt-3 rounded-lg bg-bg px-3 py-2 text-xs text-muted">
          Chỉ nhập mã do <strong className="text-fg">chính bạn</strong> vừa yêu cầu từ một agent bạn đang dùng. Nếu ai
          đó nhắn bạn nhập mã này để &ldquo;xác minh tài khoản&rdquo;, đó là lừa đảo, đừng nhập.
        </p>
        <input
          value={code}
          onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
          inputMode="numeric"
          autoComplete="one-time-code"
          autoFocus
          aria-label="Mã xác nhận"
          placeholder="000000"
          className="mt-4 w-full rounded-lg border border-field bg-bg px-3 py-2 text-center font-mono text-2xl tracking-[0.4em]"
        />
        {lookup.error && (
          <p role="alert" className="mt-3 text-sm text-red-600 dark:text-red-400">
            {errorText(lookup.error.message)}
          </p>
        )}
        <button
          type="submit"
          disabled={code.length !== 6 || lookup.isPending}
          className={`${buttonClass} mt-4 bg-accent text-onacc hover:opacity-90`}
        >
          Tiếp tục
        </button>
      </form>
    );
  }

  const { email, scopes } = lookup.data;
  const approved = scopes.map((scope) => scope.id);
  return (
    <section className="rounded-xl border border-line bg-card p-5">
      <h1 className="font-display text-xl font-bold">Cho phép agent?</h1>
      <p className="mt-3 text-sm">
        Một agent xin quyền truy cập tài khoản <strong>{email}</strong>.
      </p>
      <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
        {scopes.map((scope) => (
          <li key={scope.id}>{scope.description}</li>
        ))}
      </ul>
      <p className="mt-3 rounded-lg bg-bg px-3 py-2 text-xs text-muted">
        Chỉ cho phép nếu bạn vừa khởi tạo việc này từ agent của mình. Quyền chỉ để đọc, tự hết sau 30 ngày không gia
        hạn.
      </p>
      {decide.error && (
        <p role="alert" className="mt-3 text-sm text-red-600 dark:text-red-400">
          {errorText(decide.error.message)}
        </p>
      )}
      <div className="mt-5 flex gap-3">
        <button
          type="button"
          autoFocus
          disabled={decide.isPending}
          onClick={() => answer([])}
          className={`${buttonClass} border border-line hover:bg-bg`}
        >
          Từ chối
        </button>
        <button
          type="button"
          disabled={decide.isPending}
          onClick={() => answer(approved)}
          className={`${buttonClass} bg-accent text-onacc hover:opacity-90`}
        >
          Cho phép
        </button>
      </div>
    </section>
  );
}
