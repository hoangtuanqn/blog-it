'use client';

import { usePracticed } from '@/hooks/usePracticed';
import { CheckIcon } from './ui';

export function PracticedToggle({ id }: { id: number }) {
  const { ids, toggle } = usePracticed();
  const done = ids.has(id);
  return (
    <button
      type="button"
      aria-pressed={done}
      onClick={() => toggle(id)}
      className={`flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border px-4 font-semibold transition ${done ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300' : 'border-line hover:border-accent'}`}
    >
      {done && <CheckIcon />}
      {done ? 'Đã luyện xong' : 'Đánh dấu đã luyện'}
    </button>
  );
}

/** Số thứ tự của câu, đổi thành dấu tích khi đã luyện. */
export function PracticedMark({ id, position }: { id: number; position: number }) {
  const { ids } = usePracticed();
  const done = ids.has(id);
  return (
    <span
      className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-semibold ${done ? 'bg-emerald-500 text-white' : 'bg-card text-muted'}`}
    >
      {done ? <CheckIcon /> : position}
      {done && <span className="sr-only">Đã luyện câu {position}</span>}
    </span>
  );
}
