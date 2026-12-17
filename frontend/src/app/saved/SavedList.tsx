'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { EVENTS } from '@/config/constants';
import { getSaved, removeSaved, type SavedItem } from '@/lib/saved';

export function SavedList() {
  const [list, setList] = useState<SavedItem[] | null>(null);
  useEffect(() => {
    const read = () => setList(getSaved());
    read();
    window.addEventListener(EVENTS.savedChange, read);
    return () => window.removeEventListener(EVENTS.savedChange, read);
  }, []);

  if (list && list.length === 0)
    return (
      <div className="rounded-2xl border border-line bg-card p-10 text-center">
        <p className="font-display text-xl font-bold">Bạn chưa lưu bài nào</p>
        <p className="mt-2 text-muted">Bấm “Lưu đọc sau” ở đầu mỗi bài viết để gom lại đây.</p>
        <Link
          href="/"
          className="mt-5 inline-flex min-h-11 items-center rounded-full bg-accent px-6 font-semibold text-onacc transition hover:opacity-90"
        >
          Khám phá bài viết
        </Link>
      </div>
    );

  return (
    <ul className="divide-y divide-line border-y border-line">
      {(list ?? []).map((x) => (
        <li key={x.id} className="flex items-center justify-between gap-4 py-4">
          <div className="min-w-0">
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-accent">{x.cat || 'Bài viết'}</p>
            <Link href={x.url} className="mt-1 block font-semibold hover:text-accent">
              {x.title}
            </Link>
          </div>
          <button
            type="button"
            onClick={() => removeSaved(x.id)}
            className="shrink-0 min-h-11 rounded-md border border-line px-3 text-sm text-muted transition hover:border-accent hover:text-accent"
          >
            Bỏ lưu
          </button>
        </li>
      ))}
    </ul>
  );
}
