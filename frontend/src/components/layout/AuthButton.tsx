'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { EVENTS, STORAGE_KEYS } from '@/config/constants';
import { useMe } from '@/hooks/useMe';
import { useSyncSaved } from '@/hooks/useSaved';
import { openLogin } from '@/lib/auth';
import { toast } from '@/lib/toast';
import { track } from '@/lib/track';
import type { Me } from '@/lib/types';
import { AccountMenu } from './AccountMenu';
import { LoginModal, type AuthMode } from './LoginModal';

const MOBILE_MEDIA_QUERY = '(max-width: 767px)';

function useLoginRequestHandler(openModal: (mode: AuthMode) => void) {
  const router = useRouter();

  useEffect(() => {
    const onOpenLogin = (event: Event) => {
      const mode: AuthMode = (event as CustomEvent).detail === 'register' ? 'register' : 'login';
      if (!matchMedia(MOBILE_MEDIA_QUERY).matches) return openModal(mode);
      const next = encodeURIComponent(location.pathname + location.search);
      router.push(`/dang-nhap?next=${next}${mode === 'register' ? '&mode=register' : ''}`);
    };
    window.addEventListener(EVENTS.openLogin, onOpenLogin);
    return () => window.removeEventListener(EVENTS.openLogin, onOpenLogin);
  }, [router, openModal]);
}

function useToastOnLoginError() {
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('login') === 'error') toast(`Đăng nhập không thành công (mã: ${params.get('reason') ?? 'unknown'})`);
  }, []);
}

function announceWelcome(me: Me) {
  const welcome = sessionStorage.getItem(STORAGE_KEYS.welcome);
  if (!welcome) return;
  sessionStorage.removeItem(STORAGE_KEYS.welcome);
  const isRegister = welcome === 'register';
  track(isRegister ? 'sign_up' : 'login');
  toast(isRegister ? 'Đã tạo tài khoản. Kiểm tra email để xác minh nhé.' : `Đã đăng nhập, chào ${me.name}`);
}

function useSyncSessionState(me: Me | null | undefined) {
  const { mutate: syncSaved } = useSyncSaved();

  useEffect(() => {
    if (me === undefined) return;
    if (!me) return localStorage.removeItem(STORAGE_KEYS.authed);
    localStorage.setItem(STORAGE_KEYS.authed, '1');
    announceWelcome(me);
    // Gộp bài lưu của trình duyệt lên tài khoản, rồi lấy danh sách từ DB làm chuẩn (mỗi tab một lần).
    if (sessionStorage.getItem(STORAGE_KEYS.savedSynced)) return;
    sessionStorage.setItem(STORAGE_KEYS.savedSynced, '1');
    syncSaved();
  }, [me, syncSaved]);
}

function LoginTrigger() {
  return (
    <button
      type="button"
      onClick={openLogin}
      aria-label="Đăng nhập"
      className="inline-flex h-9 w-9 sm:w-auto shrink-0 items-center justify-center whitespace-nowrap rounded-full border border-line sm:px-4 text-sm font-medium text-muted hover:border-accent hover:text-accent transition"
    >
      <svg
        className="sm:hidden"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0" />
      </svg>
      <span className="hidden sm:inline">Đăng nhập</span>
    </button>
  );
}

/** headless: trang không có header chỉ cần phần nhận lệnh mở đăng nhập, không cần nút. */
export function AuthButton({ headless }: { headless?: boolean }) {
  const me = useMe();
  const path = usePathname();
  const [loginMode, setLoginMode] = useState<AuthMode | null>(null);

  useLoginRequestHandler(setLoginMode);
  useToastOnLoginError();
  useSyncSessionState(me);

  if (me === undefined) return <span className="w-9 h-9" aria-hidden="true" />;
  if (me) return <AccountMenu me={me} />;
  return (
    <>
      {!headless && <LoginTrigger />}
      {loginMode && <LoginModal next={path} initialMode={loginMode} onClose={() => setLoginMode(null)} />}
    </>
  );
}
