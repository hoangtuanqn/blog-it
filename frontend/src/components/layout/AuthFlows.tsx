'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useForgotPassword, useResetPassword, useVerifyEmail } from '@/hooks/useAuthMutations';
import { fieldLabelClass, inputClass } from './authStyles';

const btn =
  'min-h-12 w-full rounded-xl bg-accent text-sm font-semibold text-onacc transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50';

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h1 className="font-display text-2xl font-bold">{title}</h1>
      <div className="mt-4 space-y-3 text-sm text-muted">{children}</div>
    </div>
  );
}

export function ForgotForm() {
  const { mutate: send, isPending: busy, isSuccess: done, error } = useForgotPassword();
  const err = error?.message;
  if (done)
    return (
      <Card title="Kiểm tra email của bạn">
        <p>
          Nếu email này có tài khoản đặt mật khẩu, mình đã gửi liên kết đặt lại (dùng được trong 1 giờ). Tài khoản đăng
          nhập bằng Google hoặc GitHub thì không có mật khẩu để đặt lại.
        </p>
      </Card>
    );
  return (
    <Card title="Quên mật khẩu">
      <p>Nhập email đã đăng ký, mình gửi liên kết để đặt mật khẩu mới.</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(Object.fromEntries(new FormData(e.currentTarget)));
        }}
        className="space-y-3"
      >
        <label className={fieldLabelClass}>
          Email
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            aria-invalid={Boolean(err)}
            aria-describedby={err ? 'forgot-error' : undefined}
            className={`mt-1 ${inputClass}`}
          />
        </label>
        {err && (
          <p id="forgot-error" role="alert" className="text-red-600 dark:text-red-400">
            {err}
          </p>
        )}
        <button disabled={busy} className={btn}>
          {busy ? 'Đang gửi…' : 'Gửi liên kết'}
        </button>
      </form>
    </Card>
  );
}

export function ResetForm({ token }: { token: string }) {
  const { mutate: send, isPending: busy, isSuccess: done, error } = useResetPassword();
  const err = error?.message;
  const [show, setShow] = useState(false);
  if (done)
    return (
      <Card title="Đã đổi mật khẩu">
        <p>Bạn đã bị đăng xuất khỏi các thiết bị cũ. Đăng nhập lại bằng mật khẩu mới nhé.</p>
        <Link href="/dang-nhap" className="font-semibold text-accent hover:underline">
          Đăng nhập
        </Link>
      </Card>
    );
  return (
    <Card title="Đặt mật khẩu mới">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send({ token, password: new FormData(e.currentTarget).get('password') });
        }}
        className="space-y-3"
      >
        <label className={fieldLabelClass}>
          Mật khẩu mới (từ 8 ký tự)
          <input
            name="password"
            type={show ? 'text' : 'password'}
            required
            minLength={8}
            autoComplete="new-password"
            aria-invalid={Boolean(err)}
            aria-describedby={err ? 'reset-error' : undefined}
            className={`mt-1 ${inputClass}`}
          />
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} /> Hiện mật khẩu
        </label>
        {err && (
          <p id="reset-error" role="alert" className="text-red-600 dark:text-red-400">
            {err}{' '}
            <Link href="/quen-mat-khau" className="font-semibold text-accent hover:underline">
              Gửi liên kết mới
            </Link>
          </p>
        )}
        <button disabled={busy || !token} className={btn}>
          {busy ? 'Đang lưu…' : 'Lưu mật khẩu'}
        </button>
      </form>
    </Card>
  );
}

export function VerifyView({ token }: { token: string }) {
  const { mutate: verify, isSuccess, error } = useVerifyEmail();
  useEffect(() => verify(token), [token, verify]);
  const state = isSuccess ? 'ok' : (error?.message ?? 'loading');
  if (state === 'loading')
    return (
      <Card title="Đang xác minh…">
        <p>Chờ một chút.</p>
      </Card>
    );
  if (state === 'ok')
    return (
      <Card title="Đã xác minh email">
        <p>Cảm ơn bạn, tài khoản đã được xác minh.</p>
        <Link href="/" className="font-semibold text-accent hover:underline">
          Về trang chủ
        </Link>
      </Card>
    );
  return (
    <Card title="Không xác minh được">
      <p>{state}</p>
      <Link href="/" className="font-semibold text-accent hover:underline">
        Về trang chủ
      </Link>
    </Card>
  );
}
