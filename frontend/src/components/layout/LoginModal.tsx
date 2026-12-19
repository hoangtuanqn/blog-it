'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { STORAGE_KEYS } from '@/config/constants';
import { IMAGES } from '@/config/site';
import { useLogin } from '@/hooks/useAuthMutations';
import { githubHref, loginHref } from '@/lib/auth';
import { EyeIcon, GithubIcon, GoogleIcon } from './AuthIcons';
import { inputClass, socialButtonClass } from './authStyles';

type AuthMode = 'login' | 'register';

function rememberWelcome(mode: AuthMode) {
  sessionStorage.setItem(STORAGE_KEYS.welcome, mode);
}

function SocialButtons({ next }: { next: string }) {
  return (
    <div className="mt-6 space-y-3">
      <a href={loginHref(next)} onClick={() => rememberWelcome('login')} className={socialButtonClass}>
        <GoogleIcon />
        Tiếp tục với Google
      </a>
      <a href={githubHref(next)} onClick={() => rememberWelcome('login')} className={socialButtonClass}>
        <GithubIcon />
        Tiếp tục với GitHub
      </a>
    </div>
  );
}

function PasswordField({ mode }: { mode: AuthMode }) {
  const [isVisible, setIsVisible] = useState(false);
  const isRegister = mode === 'register';

  return (
    <div className="relative">
      <input
        name="password"
        type={isVisible ? 'text' : 'password'}
        required
        minLength={isRegister ? 8 : 1}
        autoComplete={isRegister ? 'new-password' : 'current-password'}
        placeholder={isRegister ? 'Mật khẩu (từ 8 ký tự)' : 'Mật khẩu'}
        aria-label="Mật khẩu"
        className={`${inputClass} pr-12`}
      />
      <button
        type="button"
        onClick={() => setIsVisible(!isVisible)}
        aria-label={isVisible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
        aria-pressed={isVisible}
        className="absolute right-1 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full text-muted transition hover:text-fg"
      >
        <EyeIcon off={isVisible} />
      </button>
    </div>
  );
}

function useLoginSubmit(mode: AuthMode, onDone: () => void) {
  const login = useLogin();
  const [errorMessage, setErrorMessage] = useState('');

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setErrorMessage('');
    login.mutate(
      { mode, body },
      {
        onSuccess: () => {
          rememberWelcome(mode);
          onDone();
        },
        onError: (error) => setErrorMessage(error.message),
      },
    );
  }

  return { isPending: login.isPending, errorMessage, clearError: () => setErrorMessage(''), handleSubmit };
}

export function LoginForm({ next, onDone }: { next: string; onDone: () => void }) {
  const [mode, setMode] = useState<AuthMode>('login');
  const { isPending, errorMessage, clearError, handleSubmit } = useLoginSubmit(mode, onDone);
  const isLogin = mode === 'login';

  function handleToggleMode() {
    setMode(isLogin ? 'register' : 'login');
    clearError();
  }

  return (
    <div>
      <h2 id="login-title" className="font-display text-2xl font-bold">
        {isLogin ? 'Chào mừng quay lại' : 'Tạo tài khoản'}
      </h2>
      <p className="mt-1 text-sm text-muted">Lưu bài, bình luận và nhận bài mới theo chủ đề.</p>
      <SocialButtons next={next} />
      <div className="my-5 flex items-center gap-3 text-xs text-muted">
        <span className="h-px flex-1 bg-line" />
        hoặc dùng email
        <span className="h-px flex-1 bg-line" />
      </div>
      <form onSubmit={handleSubmit} className="space-y-3">
        {!isLogin && (
          <input
            name="name"
            required
            maxLength={60}
            autoComplete="name"
            placeholder="Tên hiển thị"
            aria-label="Tên hiển thị"
            className={inputClass}
          />
        )}
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="Email"
          aria-label="Email"
          className={inputClass}
        />
        <PasswordField mode={mode} />
        {isLogin && (
          <Link href="/quen-mat-khau" className="block text-right text-sm text-muted hover:text-accent hover:underline">
            Quên mật khẩu?
          </Link>
        )}
        {errorMessage && (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {errorMessage}
          </p>
        )}
        <button
          disabled={isPending}
          className="min-h-12 w-full rounded-xl bg-accent text-sm font-semibold text-onacc shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPending ? 'Đang gửi…' : isLogin ? 'Đăng nhập' : 'Đăng ký'}
        </button>
      </form>
      <p className="mt-5 text-center text-sm text-muted">
        {isLogin ? 'Chưa có tài khoản?' : 'Đã có tài khoản?'}{' '}
        <button type="button" onClick={handleToggleMode} className="font-semibold text-accent hover:underline">
          {isLogin ? 'Đăng ký' : 'Đăng nhập'}
        </button>
      </p>
    </div>
  );
}

export function LoginModal({ next, onClose }: { next: string; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => e.target === dialogRef.current && onClose()}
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
