'use client';

import { useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import { STORAGE_KEYS } from '@/config/constants';
import { IMAGES } from '@/config/site';
import { useLogin } from '@/hooks/useAuthMutations';
import { githubHref, loginHref } from '@/lib/auth';
import { EyeIcon, GithubIcon, GoogleIcon } from './AuthIcons';
import { fieldLabelClass, inputClass, socialButtonClass } from './authStyles';

export type AuthMode = 'login' | 'register';

function rememberWelcome(mode: AuthMode) {
  sessionStorage.setItem(STORAGE_KEYS.welcome, mode);
}

const legalLink = 'text-accent underline';

function Terms() {
  return (
    <>
      <Link href="/dieu-khoan" target="_blank" className={legalLink}>
        Điều khoản sử dụng
      </Link>{' '}
      và{' '}
      <Link href="/chinh-sach-bao-mat" target="_blank" className={legalLink}>
        Chính sách bảo mật
      </Link>
    </>
  );
}

function SocialButtons({ next, onPick }: { next: string; onPick: (e: React.MouseEvent) => void }) {
  return (
    <div className="mt-4 space-y-2">
      <a href={loginHref(next)} onClick={onPick} className={socialButtonClass}>
        <GoogleIcon />
        Tiếp tục với Google
      </a>
      <a href={githubHref(next)} onClick={onPick} className={socialButtonClass}>
        <GithubIcon />
        Tiếp tục với GitHub
      </a>
    </div>
  );
}

function PasswordField({ mode, errorId }: { mode: AuthMode; errorId?: string }) {
  const id = useId();
  const [isVisible, setIsVisible] = useState(false);
  const isRegister = mode === 'register';

  return (
    <div>
      <label htmlFor={id} className={fieldLabelClass}>
        {isRegister ? 'Mật khẩu (từ 8 ký tự)' : 'Mật khẩu'}
      </label>
      <div className="relative mt-1">
        <input
          id={id}
          aria-invalid={Boolean(errorId)}
          aria-describedby={errorId}
          name="password"
          type={isVisible ? 'text' : 'password'}
          required
          minLength={isRegister ? 8 : 1}
          autoComplete={isRegister ? 'new-password' : 'current-password'}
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

type LoginFormProps = { next: string; onDone: () => void; heading?: 'h1' | 'h2'; initialMode?: AuthMode };

export function LoginForm({ next, onDone, heading: Heading = 'h2', initialMode = 'login' }: LoginFormProps) {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const { isPending, errorMessage, clearError, handleSubmit } = useLoginSubmit(mode, onDone);
  const isLogin = mode === 'login';
  const errorId = useId();
  const describedBy = errorMessage ? errorId : undefined;

  const consentRef = useRef<HTMLInputElement>(null);
  // chế độ đăng ký: chưa tích đồng ý thì không cho đi tiếp bằng Google/GitHub
  function handleSocial(e: React.MouseEvent) {
    if (consentRef.current && !consentRef.current.reportValidity()) return e.preventDefault();
    rememberWelcome('login');
  }

  function handleToggleMode() {
    setMode(isLogin ? 'register' : 'login');
    clearError();
  }

  return (
    <div>
      <Heading id="login-title" className="font-display text-2xl font-bold">
        {isLogin ? 'Chào mừng quay lại' : 'Tạo tài khoản'}
      </Heading>
      <p className="mt-1 text-sm text-muted">Lưu bài, bình luận và nhận bài mới theo chủ đề.</p>
      {!isLogin && (
        <label className="mt-3 flex items-start gap-2 text-sm">
          <input
            ref={consentRef}
            type="checkbox"
            required
            form="auth-form"
            className="mt-0.5 h-5 w-5 shrink-0 accent-[rgb(var(--accent))]"
          />
          <span>
            Tôi đồng ý với <Terms />.
          </span>
        </label>
      )}
      <SocialButtons next={next} onPick={handleSocial} />
      {isLogin && (
        <p className="mt-2 text-xs text-muted">
          Lần đầu tiếp tục với Google hoặc GitHub sẽ tạo tài khoản, nghĩa là bạn đồng ý với <Terms />.
        </p>
      )}
      <div className="my-3 flex items-center gap-3 text-xs text-muted">
        <span className="h-px flex-1 bg-line" />
        hoặc dùng email
        <span className="h-px flex-1 bg-line" />
      </div>
      <form id="auth-form" onSubmit={handleSubmit} className="space-y-2.5">
        {!isLogin && (
          <label className={fieldLabelClass}>
            Tên hiển thị
            <input name="name" required maxLength={60} autoComplete="name" className={`mt-1 ${inputClass}`} />
          </label>
        )}
        <label className={fieldLabelClass}>
          Email
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            aria-invalid={Boolean(describedBy)}
            aria-describedby={describedBy}
            className={`mt-1 ${inputClass}`}
          />
        </label>
        <PasswordField mode={mode} errorId={describedBy} />
        {isLogin && (
          <Link href="/quen-mat-khau" className="block text-right text-sm text-muted hover:text-accent hover:underline">
            Quên mật khẩu?
          </Link>
        )}
        {errorMessage && (
          <p id={errorId} role="alert" className="text-sm text-red-600 dark:text-red-400">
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
      <p className="mt-3 text-center text-sm text-muted">
        {isLogin ? 'Chưa có tài khoản?' : 'Đã có tài khoản?'}{' '}
        <button type="button" onClick={handleToggleMode} className="font-semibold text-accent hover:underline">
          {isLogin ? 'Đăng ký' : 'Đăng nhập'}
        </button>
      </p>
    </div>
  );
}

type LoginModalProps = { next: string; initialMode: AuthMode; onClose: () => void };

export function LoginModal({ next, initialMode, onClose }: LoginModalProps) {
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
      className="m-auto max-h-[94dvh] w-[min(94vw,54rem)] overflow-y-auto rounded-3xl border border-line bg-bg p-0 text-fg shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-sm"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Đóng"
        className="absolute right-3 top-3 z-10 grid h-10 w-10 place-items-center rounded-full bg-black/50 text-lg text-white transition hover:bg-black/70"
      >
        ✕
      </button>
      {/* chiều cao cố định khớp tỉ lệ ảnh: đăng nhập và đăng ký cùng cỡ, ảnh không bị cắt mép */}
      <div className="grid md:h-[38rem] md:max-h-[94dvh] md:grid-cols-[1fr_1.15fr] md:grid-rows-[minmax(0,1fr)]">
        <div className="p-6 pt-14 md:flex md:flex-col md:overflow-y-auto md:px-9 md:py-5">
          <div className="md:my-auto">
            <LoginForm next={next} initialMode={initialMode} onDone={() => window.location.reload()} />
          </div>
        </div>
        <div className="relative hidden md:block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={IMAGES.loginArt} alt="" className="absolute inset-0 h-full w-full object-cover" />
        </div>
      </div>
    </dialog>
  );
}
