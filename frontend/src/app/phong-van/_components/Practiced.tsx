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
      className={`flex min-h-11 w-full items-center justify-center gap-2 rounded-full border px-4 text-sm font-semibold transition ${done ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-white/30 text-white hover:border-sun'}`}
    >
      {done && <CheckIcon />}
      {done ? 'Đã luyện xong' : 'Đánh dấu đã luyện'}
    </button>
  );
}

/** Số thứ tự của câu, đổi thành dấu tích khi đã luyện. */
export function PracticedMark({ id, position, small }: { id: number; position: number; small?: boolean }) {
  const { ids } = usePracticed();
  const done = ids.has(id);
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-full font-semibold tabular-nums ${small ? 'h-6 w-6 text-xs' : 'h-9 w-9 text-sm'} ${done ? 'bg-emerald-500 text-white' : 'bg-card text-muted'}`}
    >
      {done ? <CheckIcon /> : position}
      {done && <span className="sr-only">Đã luyện câu {position}</span>}
    </span>
  );
}
