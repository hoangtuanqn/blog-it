'use client';

import { useState, type ReactNode } from 'react';
import { STORAGE_KEYS } from '@/config/constants';
import { useStorage } from '@/hooks/useStorage';

/** Che đáp án để tự trả lời trước. Chế độ che được giữ khi chuyển câu, nên đặt key theo câu hỏi. */
export function AnswerCover({ children }: { children: ReactNode }) {
  const [saved, save] = useStorage(STORAGE_KEYS.hideAnswer, '0');
  const [revealed, setRevealed] = useState(false);
  const covered = saved === '1' && !revealed;
  return (
    <section className="mt-6">
      <div className="flex min-h-12 flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-lg font-bold">Đáp án mẫu</h2>
        <button
          type="button"
          role="switch"
          aria-checked={covered}
          onClick={() => {
            save(covered ? '0' : '1');
            setRevealed(false);
          }}
          className="flex min-h-11 items-center gap-2 text-sm font-semibold text-muted hover:text-fg"
        >
          Ẩn để tự trả lời trước
          <span className={`flex h-6 w-11 rounded-full p-1 transition ${covered ? 'bg-accent' : 'bg-line'}`}>
            <span className={`h-4 w-4 rounded-full bg-bg transition ${covered ? 'translate-x-5' : ''}`} />
          </span>
        </button>
      </div>
      <div className="relative">
        <div
          className={`transition duration-300 ${covered ? 'opacity-60 blur-[7px] select-none' : ''}`}
          inert={covered}
        >
          {children}
        </div>
        {covered && (
          <div className="absolute inset-0 flex justify-center pt-16">
            <button
              type="button"
              onClick={() => setRevealed(true)}
              className="sticky top-40 h-11 rounded-full bg-accent px-7 font-semibold text-onacc shadow-lg hover:opacity-90"
            >
              Xem đáp án câu này
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
