'use client';

import { useRef, useState } from 'react';
import { TechLogo } from './TechLogo';

export type SetOption = { topic: string; set: string; name: string; group: string; total: number };

// gõ không dấu, không phân biệt hoa thường vẫn tìm ra
const plain = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/đ/gi, 'd')
    .toLowerCase();

type Props = { sets: SetOption[]; value: number; onChange: (index: number) => void };

/** Ô chọn đề có tìm kiếm, mở giữa màn hình để trang không bị cuộn theo. */
export function SetPicker({ sets, value, onChange }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState('');
  const current = sets[value];
  const found = sets
    .map((set, index) => ({ set, index }))
    .filter(({ set }) => plain(`${set.name} ${set.group}`).includes(plain(query)));
  const groups = [...new Set(found.map(({ set }) => set.group))];

  const close = () => dialog.current?.close();
  const pick = (index: number) => {
    onChange(index);
    close();
  };

  return (
    <div>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        aria-haspopup="dialog"
        disabled={!current}
        className="group flex w-full items-center border-b border-white/15 py-2 text-left"
      >
        <span className="w-16 shrink-0 text-sm text-white/60 sm:w-24">Đề</span>
        <span className="flex min-h-11 min-w-0 flex-1 items-center gap-3 rounded-full border border-white/20 px-4 transition group-hover:border-sun">
          <span className="min-w-0 flex-1 truncate font-bold">{current?.name ?? 'Chưa có đề'}</span>
          {current && <span className="shrink-0 text-sm text-white/60">{current.total} câu</span>}
          <span className="text-white/60" aria-hidden="true">
            ▾
          </span>
        </span>
      </button>
      {/* dialog của trình duyệt tự lo Esc và giữ tiêu điểm; bấm ra ngoài cũng đóng */}
      <dialog
        ref={dialog}
        aria-label="Chọn đề"
        onClose={() => setQuery('')}
        onClick={(event) => event.target === dialog.current && close()}
        className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-3xl bg-white text-slate-900 shadow-2xl backdrop:bg-black/60"
      >
        <div className="p-3">
          <input
            type="search"
            aria-label="Tìm đề"
            placeholder="Tìm đề: java, golang, docker..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== 'Enter' || !found[0]) return;
              // không chặn thì Enter bấm luôn nút vừa nhận lại tiêu điểm và hộp mở lại
              event.preventDefault();
              pick(found[0].index);
            }}
            className="min-h-11 w-full rounded-xl border border-slate-500 bg-slate-50 px-3 text-slate-900 outline-none focus:border-slate-400"
          />
          <ul className="mt-2 h-[min(24rem,55dvh)] overflow-y-auto overscroll-contain">
            {groups.map((group) => (
              <li key={group}>
                <p className="sticky top-0 bg-white px-2 py-2 text-xs font-bold text-slate-500">{group}</p>
                <ul>
                  {found
                    .filter(({ set }) => set.group === group)
                    .map(({ set, index }) => (
                      <li key={`${set.topic}/${set.set}`}>
                        <button
                          type="button"
                          onClick={() => pick(index)}
                          aria-current={index === value}
                          className="flex min-h-12 w-full items-center gap-3 rounded-xl px-2 text-left hover:bg-slate-100 focus-visible:bg-slate-100 aria-[current=true]:bg-amber-100"
                        >
                          <TechLogo slug={set.set} name={set.name} small />
                          <span className="min-w-0 flex-1 truncate text-sm font-semibold">{set.name}</span>
                          <span className="shrink-0 text-xs text-slate-500">{set.total} câu</span>
                        </button>
                      </li>
                    ))}
                </ul>
              </li>
            ))}
            {!found.length && <li className="px-2 py-3 text-sm text-slate-500">Không có đề nào khớp “{query}”.</li>}
          </ul>
        </div>
      </dialog>
    </div>
  );
}
