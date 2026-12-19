'use client';

import { useRef, useState } from 'react';
import { CommentForm } from '@/components/post/CommentForm';
import { openLogin, openRegister } from '@/lib/auth';

const BUTTON_CLASS = 'min-h-11 rounded-full px-6 text-sm font-semibold transition hover:opacity-90';

export function CommentLoginGate({ slug, max }: { slug: string; max: number }) {
  const coverRef = useRef<HTMLButtonElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  function close() {
    // focus trước rồi mới đóng: onFocus mở overlay, lệnh đóng chạy sau nên thắng
    coverRef.current?.focus();
    setIsOpen(false);
  }

  return (
    <div className="relative" onKeyDown={(e) => e.key === 'Escape' && isOpen && close()}>
      {/* form thật của người đã đăng nhập, chỉ để nhìn; nút phủ bên trên nhận bấm và focus */}
      <div inert>
        <CommentForm slug={slug} max={max} />
      </div>
      <button
        ref={coverRef}
        type="button"
        aria-label="Viết bình luận (cần đăng nhập)"
        onFocus={() => setIsOpen(true)}
        onClick={() => setIsOpen(true)}
        className="absolute inset-0 cursor-text rounded-xl"
      />
      {isOpen && (
        <div
          role="group"
          aria-label="Đăng nhập để bình luận"
          className="absolute inset-0 flex items-center justify-center gap-3 rounded-xl bg-black/60"
        >
          <button type="button" onClick={openLogin} className={`${BUTTON_CLASS} bg-white text-black`}>
            Đăng nhập
          </button>
          <button type="button" onClick={openRegister} className={`${BUTTON_CLASS} bg-accent text-onacc`}>
            Đăng ký
          </button>
          <button
            type="button"
            onClick={close}
            aria-label="Đóng"
            className="absolute right-1 top-1 grid h-11 w-11 place-items-center rounded-full bg-black/80 text-lg text-white hover:bg-black"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
