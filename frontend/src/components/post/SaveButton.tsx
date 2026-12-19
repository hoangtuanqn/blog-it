'use client';

import { useEffect, useState } from 'react';
import { EVENTS } from '@/config/constants';
import { getSaved, toggleSaved, type SavedItem } from '@/lib/saved';
import { toast } from '@/lib/toast';
import { track } from '@/lib/track';

export function SaveButton({ item, compact }: { item: SavedItem; compact?: boolean }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const read = () => setOn(getSaved().some((x) => x.id === item.id));
    read();
    window.addEventListener(EVENTS.savedChange, read);
    return () => window.removeEventListener(EVENTS.savedChange, read);
  }, [item.id]);

  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={compact ? 'Lưu đọc sau' : undefined}
      onClick={() => {
        const on = toggleSaved(item);
        if (on) track('save_post', { post: item.url });
        toast(on ? 'Đã lưu để đọc sau' : 'Đã bỏ khỏi danh sách đã lưu');
      }}
      className={
        compact
          ? `grid h-11 w-11 place-items-center rounded-full hover:bg-card ${on ? 'text-accent' : 'text-muted'}`
          : `ml-auto inline-flex min-h-11 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition hover:border-accent hover:text-accent ${on ? 'text-accent border-accent' : 'border-line text-muted'}`
      }
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill={compact && on ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M6 3h12v18l-6-4-6 4V3Z" />
      </svg>
      {!compact && <span>{on ? 'Đã lưu' : 'Lưu đọc sau'}</span>}
    </button>
  );
}
