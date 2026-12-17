'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { usePracticed } from '@/hooks/usePracticed';
import type { OutlineItem } from '@/lib/interview';
import { LEVEL_BARS } from './ui';

type Props = { name: string; href: string; icon: ReactNode; items: OutlineItem[] };

/** Người học cần biết mình đang ở đâu và bấm một lần là học tiếp được. */
export function ProgressCard({ name, href, icon, items }: Props) {
  const { ids } = usePracticed();
  const todo = items.filter((item) => !ids.has(item.id));
  const done = items.length - todo.length;
  // ưu tiên câu đọc được trọn, để bấm "học tiếp" không đụng ngay ổ khóa
  const next = todo.find((item) => !item.locked) ?? todo[0];
  const levels = Object.keys(LEVEL_BARS)
    .map((level) => {
      const all = items.filter((item) => item.level === level);
      return { level, total: all.length, done: all.filter((item) => ids.has(item.id)).length };
    })
    .filter((row) => row.total);

  return (
    <div className="rounded-3xl bg-bg p-6 text-fg shadow-2xl shadow-black/30 md:p-7">
      <div className="flex items-center gap-4">
        {icon}
        <div className="min-w-0">
          <p className="font-display text-lg font-bold">Tiến độ đề {name}</p>
          <p className="text-sm text-muted">
            Đã luyện {done} trên {items.length} câu
          </p>
        </div>
      </div>

      <dl className="mt-6 space-y-3.5">
        {levels.map((row) => (
          <div key={row.level} className="grid grid-cols-[4.5rem_1fr_3.5rem] items-center gap-3 text-sm">
            <dt className="font-semibold">{row.level}</dt>
            <dd className="h-2 overflow-hidden rounded-full bg-line/60" aria-hidden="true">
              <span
                className={`block h-full rounded-full transition-all ${LEVEL_BARS[row.level]}`}
                style={{ width: `${(row.done / row.total) * 100}%` }}
              />
            </dd>
            <dd className="text-right text-muted tabular-nums">
              {row.done}/{row.total}
            </dd>
          </div>
        ))}
      </dl>

      {next ? (
        <Link
          href={`${href}/${next.slug}`}
          className="mt-7 block rounded-2xl bg-sun px-5 py-3.5 text-onsun transition hover:brightness-105"
        >
          <span className="block font-bold">
            {done ? 'Học tiếp' : 'Bắt đầu'} từ câu {next.position}
          </span>
          <span className="mt-0.5 line-clamp-1 text-sm">{next.title}</span>
        </Link>
      ) : (
        <Link href={href} className="mt-7 block rounded-2xl bg-sun px-5 py-3.5 text-center font-bold text-onsun">
          Bạn đã luyện hết, xem lại đề
        </Link>
      )}
      <p className="mt-3 text-center text-xs text-muted">Tiến độ được lưu trên trình duyệt này.</p>
    </div>
  );
}
