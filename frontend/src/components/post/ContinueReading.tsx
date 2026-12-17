'use client';

import Link from 'next/link';
import { useSyncExternalStore } from 'react';
import { STORAGE_KEYS } from '@/config/constants';
import type { Reading } from '@/lib/reading';

const subscribe = (cb: () => void) => {
  window.addEventListener('storage', cb);
  return () => window.removeEventListener('storage', cb);
};

export function ContinueReading() {
  // snapshot là chuỗi để so sánh ổn định; server render trả "[]" nên không lệch hydration
  const raw = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(STORAGE_KEYS.reading) ?? '[]',
    () => '[]',
  );
  let item: Reading | undefined;
  try {
    item = JSON.parse(raw)[0];
  } catch {}
  if (!item) return null;
  return (
    <Link
      href={`${item.url}?r=1`}
      className="mb-10 block rounded-2xl border border-line bg-card p-5 hover:border-accent transition"
    >
      <p className="font-mono text-xs font-bold uppercase tracking-wider text-accent">Tiếp tục đọc</p>
      <p className="mt-1 font-semibold">{item.title}</p>
      <div className="mt-3 h-1.5 rounded-full bg-line overflow-hidden">
        <div className="h-full bg-accent" style={{ width: `${Math.round(item.pct * 100)}%` }} />
      </div>
      <p className="mt-1 text-xs text-muted">Bạn đã đọc khoảng {Math.round(item.pct * 100)}%</p>
    </Link>
  );
}
