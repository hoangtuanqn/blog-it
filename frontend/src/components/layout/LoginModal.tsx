'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { STORAGE_KEYS } from '@/config/constants';
import { IMAGES } from '@/config/site';
import { useLogin } from '@/hooks/useAuthMutations';
import { githubHref, loginHref } from '@/lib/auth';

export const inp =
  'w-full min-h-12 rounded-xl border border-line bg-card px-4 text-sm text-fg outline-none transition placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/20';
const social =
  'flex min-h-12 w-full items-center justify-center gap-3 rounded-xl border border-line bg-card text-sm font-semibold transition hover:border-accent hover:bg-bg focus-visible:outline-2 focus-visible:outline-accent';

const GoogleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
    <path
      fill="#EA4335"
      d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"
    />
    <path
      fill="#4285F4"
      d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z"
    />
    <path
      fill="#FBBC05"
      d="M10.5 28.7A14.5 14.5 0 0 1 9.5 24c0-1.6.3-3.2.8-4.7l-7.9-6.1A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.9-6.1z"
    />
    <path
      fill="#34A853"
      d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"
    />
  </svg>
);
const GithubIcon = () => (
  <svg width="20" height="20" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
    <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.5 7.5 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z" />
  </svg>
);
const EyeIcon = ({ off }: { off: boolean }) => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
    <circle cx="12" cy="12" r="3" />
    {off && <path d="M3 3l18 18" />}
  </svg>
);

export function LoginForm({ next, onDone }: { next: string; onDone: () => void }) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const login = useLogin();
  const busy = login.isPending;
  const [err, setErr] = useState('');
  const [show, setShow] = useState(false);

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setErr('');
    login.mutate(
      { mode, body },
      {
        onSuccess: () => {
          sessionStorage.setItem(STORAGE_KEYS.welcome, mode);
          onDone();
        },
        onError: (x) => setErr(x.message),
      },
    );
  }

  return (
    <div>
      <h2 id="login-title" className="font-display text-2xl font-bold">
        {mode === 'login' ? 'Chào mừng quay lại' : 'Tạo tài khoản'}
      </h2>
      <p className="mt-1 text-sm text-muted">Lưu bài, bình luận và nhận bài mới theo chủ đề.</p>
      <div className="mt-6 space-y-3">
        <a
          href={loginHref(next)}
          onClick={() => sessionStorage.setItem(STORAGE_KEYS.welcome, 'login')}
          className={social}
        >
          <GoogleIcon />
          Tiếp tục với Google
        </a>
        <a
          href={githubHref(next)}
          onClick={() => sessionStorage.setItem(STORAGE_KEYS.welcome, 'login')}
          className={social}
        >
          <GithubIcon />
          Tiếp tục với GitHub
        </a>
      </div>
      <div className="my-5 flex items-center gap-3 text-xs text-muted">
        <span className="h-px flex-1 bg-line" />
        hoặc dùng email
        <span className="h-px flex-1 bg-line" />
      </div>
      <form onSubmit={submit} className="space-y-3">
        {mode === 'register' && (
          <input
            name="name"
            required
            maxLength={60}
            autoComplete="name"
            placeholder="Tên hiển thị"
            aria-label="Tên hiển thị"
            className={inp}
          />
        )}
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="Email"
          aria-label="Email"
          className={inp}
        />
        <div className="relative">
          <input
            name="password"
            type={show ? 'text' : 'password'}
            required
            minLength={mode === 'register' ? 8 : 1}
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            placeholder={mode === 'register' ? 'Mật khẩu (từ 8 ký tự)' : 'Mật khẩu'}
            aria-label="Mật khẩu"
            className={`${inp} pr-12`}
          />
          <button
            type="button"
            onClick={() => setShow(!show)}
            aria-label={show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
            aria-pressed={show}
            className="absolute right-1 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full text-muted transition hover:text-fg"
          >
            <EyeIcon off={show} />
          </button>
        </div>
        {mode === 'login' && (
          <Link href="/quen-mat-khau" className="block text-right text-sm text-muted hover:text-accent hover:underline">
            Quên mật khẩu?
          </Link>
        )}
        {err && (
          <p role="alert" className="text-sm text-red-600">
            {err}
          </p>
        )}
        <button
          disabled={busy}
          className="min-h-12 w-full rounded-xl bg-accent text-sm font-semibold text-onacc shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {busy ? 'Đang gửi…' : mode === 'login' ? 'Đăng nhập' : 'Đăng ký'}
        </button>
      </form>
      <p className="mt-5 text-center text-sm text-muted">
        {mode === 'login' ? 'Chưa có tài khoản?' : 'Đã có tài khoản?'}{' '}
        <button
          type="button"
          onClick={() => {
            setMode(mode === 'login' ? 'register' : 'login');
            setErr('');
          }}
          className="font-semibold text-accent hover:underline"
        >
          {mode === 'login' ? 'Đăng ký' : 'Đăng nhập'}
        </button>
      </p>
    </div>
  );
}

export function LoginModal({ next, onClose }: { next: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-labelledby="login-title"
      className="m-auto w-[min(94vw,54rem)] overflow-hidden rounded-3xl border border-line bg-bg p-0 text-fg shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-sm"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Đóng"
        className="absolute right-3 top-3 z-10 grid h-10 w-10 place-items-center rounded-full bg-white/15 text-lg text-white transition hover:bg-white/30"
      >
        ✕
      </button>
      <div className="grid grid-cols-[1.05fr_1fr]">
        <div className="p-9">
          <LoginForm next={next} onDone={() => window.location.reload()} />
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={IMAGES.loginArt} alt="" className="h-full w-full object-cover" />
      </div>
    </dialog>
  );
}
