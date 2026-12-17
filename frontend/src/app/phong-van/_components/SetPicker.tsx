'use client';

import { useState } from 'react';

export type SetOption = { topic: string; set: string; name: string; total: number };

// gõ không dấu, không phân biệt hoa thường vẫn tìm ra
const plain = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/đ/gi, 'd')
    .toLowerCase();

function Badge({ name }: { name: string }) {
  return (
    <span
      className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-sun text-xs font-extrabold text-onsun"
      aria-hidden="true"
    >
      {name.slice(0, 2)}
    </span>
  );
}

type Props = { sets: SetOption[]; value: number; onChange: (index: number) => void };

/** Ô chọn đề có tìm kiếm. */
export function SetPicker({ sets, value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const current = sets[value];
  const found = sets.map((set, index) => ({ set, index })).filter(({ set }) => plain(set.name).includes(plain(query)));

  const close = () => {
    setOpen(false);
    setQuery('');
  };
  const pick = (index: number) => {
    onChange(index);
    close();
  };

  return (
    <div
      className="relative"
      onKeyDown={(event) => event.key === 'Escape' && close()}
      onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && close()}
    >
      <button
        type="button"
        onClick={() => (open ? close() : setOpen(true))}
        aria-expanded={open}
        aria-haspopup="true"
        disabled={!current}
        className="flex min-h-16 w-full items-center gap-3 rounded-2xl border border-white/20 bg-white/10 px-3 text-left hover:border-sun"
      >
        {current && <Badge name={current.name} />}
        <span className="min-w-0 flex-1">
          <span className="block truncate font-bold">{current?.name ?? 'Chưa có đề'}</span>
          {current && <span className="block text-xs text-white/60">{current.total} câu hỏi</span>}
        </span>
        <span className={`text-white/60 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true">
          ▾
        </span>
      </button>
      {open && (
        <div className="absolute inset-x-0 top-full z-20 mt-2 rounded-2xl bg-white p-2 text-slate-900 shadow-2xl motion-safe:animate-[pop_.2s_ease-out]">
          <input
            autoFocus
            type="search"
            aria-label="Tìm đề"
            placeholder="Tìm đề: java, golang, docker..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => event.key === 'Enter' && found[0] && pick(found[0].index)}
            className="min-h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-slate-900 outline-none focus:border-slate-400"
          />
          <ul className="mt-2 max-h-64 overflow-y-auto">
            {found.map(({ set, index }) => (
              <li key={`${set.topic}/${set.set}`}>
                <button
                  type="button"
                  onClick={() => pick(index)}
                  aria-current={index === value}
                  className="flex min-h-12 w-full items-center gap-3 rounded-xl px-2 text-left hover:bg-slate-100 focus-visible:bg-slate-100 aria-[current=true]:bg-amber-100"
                >
                  <Badge name={set.name} />
                  <span className="min-w-0 flex-1 truncate text-sm font-semibold">{set.name}</span>
                  <span className="shrink-0 text-right text-xs text-slate-500">
                    <span className="block capitalize">{set.topic}</span>
                    {set.total} câu
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {!found.length && <p className="px-2 py-3 text-sm text-slate-500">Không có đề nào khớp “{query}”.</p>}
        </div>
      )}
    </div>
  );
}
