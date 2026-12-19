'use client';

import { useRef, useState } from 'react';
import { openLogin, openRegister } from '@/lib/auth';

const BUTTON_CLASS = 'min-h-11 rounded-full px-6 text-sm font-semibold transition hover:opacity-90';

export function CommentLoginGate() {
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  function close() {
    // focus trước rồi mới đóng: onFocus mở overlay, lệnh đóng chạy sau nên thắng
    inputRef.current?.focus();
    setIsOpen(false);
  }

  return (
    <div className="relative" onKeyDown={(e) => e.key === 'Escape' && isOpen && close()}>
      <textarea
        ref={inputRef}
        readOnly
        aria-label="Viết bình luận (cần đăng nhập)"
        placeholder="Chia sẻ ý kiến của bạn…"
        onFocus={() => setIsOpen(true)}
        onClick={() => setIsOpen(true)}
        className="block h-32 w-full resize-none rounded-xl border border-field bg-card p-3 text-sm placeholder:text-muted"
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
            className="absolute right-1 top-1 grid h-11 w-11 place-items-center rounded-full text-lg text-white hover:bg-white/20"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
