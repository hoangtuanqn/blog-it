'use client';

import Link from 'next/link';
import { usePracticed } from '@/hooks/usePracticed';
import type { OutlineItem } from '@/lib/interview';
import { LEVEL_BARS } from './ui';

type Props = { name: string; href: string; items: OutlineItem[] };

/** Người học cần biết mình đang ở đâu và bấm một lần là học tiếp được. */
export function ProgressCard({ name, href, items }: Props) {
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
    <div>
      <p className="flex items-baseline justify-between gap-4 border-b border-white/20 pb-3">
        <span className="font-display text-xl font-bold">Đề {name}</span>
        <span className="text-sm text-white/70">
          Đã luyện {done} trên {items.length} câu
        </span>
      </p>
      <ul>
        {levels.map((row) => (
          <li key={row.level} className="border-b border-white/10">
            <Link href={`${href}?level=${row.level}`} className="group flex min-h-14 items-center gap-4">
              <span className="w-16 font-semibold group-hover:text-sun">{row.level}</span>
              <span className="h-0.5 flex-1 bg-white/15" aria-hidden="true">
                <span
                  className={`block h-full transition-all ${LEVEL_BARS[row.level]}`}
                  style={{ width: `${(row.done / row.total) * 100}%` }}
                />
              </span>
              <span className="w-14 text-right text-sm text-white/70 tabular-nums">
                {row.done}/{row.total}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {next ? (
        <Link href={`${href}/${next.slug}`} className="group mt-5 block">
          <span className="block font-bold text-sun underline-offset-4 group-hover:underline">
            {done ? 'Học tiếp' : 'Bắt đầu'} từ câu {next.position}
          </span>
          <span className="mt-1 block text-white/75">{next.title}</span>
        </Link>
      ) : (
        <Link href={href} className="mt-5 block font-bold text-sun underline-offset-4 hover:underline">
          Bạn đã luyện hết, xem lại đề
        </Link>
      )}
    </div>
  );
}
