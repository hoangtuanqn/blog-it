'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useLogout } from '@/hooks/useMe';
import type { Me } from '@/lib/types';

function useDismissOnOutsideOrEscape(ref: React.RefObject<HTMLElement | null>, isOpen: boolean, onDismiss: () => void) {
  useEffect(() => {
    if (!isOpen) return;
    const onMouseDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) onDismiss();
    };
    const onKeyDown = (e: KeyboardEvent) => e.key === 'Escape' && onDismiss();
    document.addEventListener('mousedown', onMouseDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [ref, isOpen, onDismiss]);
}

function menuLinks(me: Me) {
  return [
    ['/danh-cho-ban', 'Dành cho bạn'],
    ['/tai-khoan', 'Tài khoản và hoạt động'],
    ...(me.isAdmin ? [['/admin', 'Quản trị bình luận']] : []),
  ];
}

export function AccountMenu({ me }: { me: Me }) {
  const logout = useLogout();
  const boxRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  useDismissOnOutsideOrEscape(boxRef, isOpen, () => setIsOpen(false));

  return (
    <div ref={boxRef} className="relative">
      <button
        type="button"
        aria-label={`Tài khoản của ${me.name}`}
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
        className="w-9 h-9 overflow-hidden rounded-full ring-1 ring-line bg-card"
      >
        {me.picture ? (
          <img src={me.picture} alt="" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
        ) : (
          <span className="text-sm font-semibold">{me.name.slice(0, 1)}</span>
        )}
      </button>
      {isOpen && (
        <div className="absolute right-0 mt-2 w-56 rounded-xl border border-line bg-bg shadow-lg p-2 text-sm">
          <p className="px-3 py-2 font-medium truncate">{me.name}</p>
          {menuLinks(me).map(([href, label]) => (
            <Link
              key={href}
              href={href}
              onClick={() => setIsOpen(false)}
              className="block rounded-lg px-3 py-2 text-muted hover:bg-card hover:text-fg"
            >
              {label}
            </Link>
          ))}
          <button
            type="button"
            onClick={() => logout.mutate()}
            className="w-full text-left rounded-lg px-3 py-2 text-muted hover:bg-card hover:text-fg"
          >
            Đăng xuất
          </button>
        </div>
      )}
    </div>
  );
}
