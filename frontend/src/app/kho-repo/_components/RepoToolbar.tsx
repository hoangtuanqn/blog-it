'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { SmartIconButton } from '@/components/ui/SmartSearchUI';
import { SmartResults, useSmartSearch } from './SmartSearch';
import { SEARCH_DEBOUNCE_MS } from '@/config/constants';
import { useDismissOnOutsideOrEscape } from '@/hooks/useDismissOnOutsideOrEscape';

type Props = {
  q: string;
  category: string;
  sort: string;
  path?: string;
  label?: string;
  /** Thay danh sách sắp xếp của Kho repo */
  sorts?: string[][];
  /** Tham số URL phải giữ lại khi tìm và sắp xếp */
  extra?: Record<string, string>;
  /** Có thì thêm nút tìm thông minh bằng AI ở thanh tìm */
  smart?: 'repos' | 'library';
  /** Có thì hiện thêm ô chọn danh mục cạnh ô tìm */
  categories?: string[][];
};

const icon = 'size-4 shrink-0 fill-none stroke-current stroke-2';

export function RepoToolbar({
  q,
  category,
  sort,
  path = '/kho-repo',
  label = 'Tìm repo',
  sorts,
  extra,
  smart = 'repos',
  categories,
}: Props) {
  const smartState = useSmartSearch({ kind: smart, q, type: extra?.type });
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // bấm gợi ý hay nhóm khác thì ô tìm theo URL; đang gõ thì không ghi đè
  useEffect(() => {
    if (input.current && document.activeElement !== input.current) input.current.value = q;
  }, [q]);
  useEffect(() => () => clearTimeout(timer.current), [category]);

  function go(next: Partial<Pick<Props, 'q' | 'category' | 'sort'>>) {
    clearTimeout(timer.current);
    const params = { ...extra, q: input.current?.value.trim() ?? '', category, sort, ...next };
    const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v)).toString();
    router.replace(qs ? `${path}?${qs}` : path, { scroll: false });
  }

  const options = sorts ?? [
    ['', q ? 'Liên quan nhất' : 'Nhiều sao nhất'],
    ...(q ? [['stars', 'Nhiều sao nhất']] : []),
    ['updated', 'Mới commit'],
    ['created', 'Repo mới nhất'],
    ['name', 'Tên A–Z'],
  ];

  return (
    <>
      <div className="sticky top-12 z-10 mb-2 bg-bg py-2">
        {/* ô tìm và sắp xếp chung một thanh để không chiếm hai hàng trên điện thoại */}
        <div className="flex items-center rounded-xl border border-field bg-card focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/30">
          <form
            role="search"
            className="flex min-w-0 flex-1 items-center gap-2 pl-3 sm:pl-4"
            onSubmit={(e) => {
              e.preventDefault();
              go({});
            }}
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className={`${icon} text-muted`}>
              <path d="M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3" />
            </svg>
            <input
              ref={input}
              type="search"
              defaultValue={q}
              aria-label={label}
              placeholder="Bạn cần làm gì?"
              className="min-h-11 min-w-0 flex-1 bg-transparent text-base outline-none sm:text-sm [&::-webkit-search-cancel-button]:hidden"
              onChange={() => {
                clearTimeout(timer.current);
                timer.current = setTimeout(() => go({}), SEARCH_DEBOUNCE_MS);
              }}
            />
            {q && (
              <button
                type="button"
                aria-label="Xóa từ khóa"
                className="grid size-11 shrink-0 place-items-center rounded-lg text-muted hover:bg-bg hover:text-fg"
                onClick={() => {
                  if (input.current) input.current.value = '';
                  go({ q: '' });
                  input.current?.focus();
                }}
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" className={icon}>
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            )}
          </form>

          <SmartIconButton ready={smartState.ready} loading={smartState.isFetching} onClick={smartState.ask} />
          {categories && (
            <>
              <span aria-hidden="true" className="h-6 w-px bg-line" />
              <Dropdown
                name="Danh mục"
                path="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M16 4v4M10 10v4M18 16v4"
                options={categories}
                value={category}
                onSelect={(value) => go({ category: value })}
              />
            </>
          )}
          <span aria-hidden="true" className="h-6 w-px bg-line" />
          <Dropdown
            name="Sắp xếp"
            path="M3 6h14M3 12h10M3 18h6M18 10v10M15 17l3 3 3-3"
            options={options}
            value={sort}
            onSelect={(value) => go({ sort: value })}
          />
        </div>
      </div>
      <SmartResults state={smartState} />
    </>
  );
}

type DropdownProps = {
  name: string;
  /** Nét vẽ icon trên nút */
  path: string;
  options: string[][];
  value: string;
  onSelect: (value: string) => void;
};

function Dropdown({ name, path, options, value, onSelect }: DropdownProps) {
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  useDismissOnOutsideOrEscape(open, menu, () => setOpen(false));
  const current = options.find(([key]) => key === value)?.[1] ?? options[0][1];

  return (
    <div ref={menu} className="relative">
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex min-h-11 min-w-11 items-center justify-center gap-2 px-3 text-sm font-semibold hover:text-accent sm:min-w-44 sm:px-4"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className={`${icon} text-muted`}>
          <path d={path} />
        </svg>
        <span className="sr-only flex-1 text-left sm:not-sr-only">
          <span className="sr-only">{name}: </span>
          {current}
        </span>
        <svg aria-hidden="true" viewBox="0 0 24 24" className={`${icon} hidden sm:block ${open ? 'rotate-180' : ''}`}>
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      {open && (
        <ul className="absolute right-0 top-full z-20 mt-2 max-h-[60vh] w-56 overflow-y-auto rounded-xl border border-line bg-bg p-1.5 shadow-xl">
          {options.map(([key, label]) => (
            <li key={key}>
              <button
                type="button"
                aria-pressed={value === key}
                onClick={() => {
                  setOpen(false);
                  onSelect(key);
                }}
                className="flex min-h-11 w-full items-center justify-between gap-3 rounded-lg px-3 text-left text-sm hover:bg-card aria-pressed:font-semibold aria-pressed:text-accent"
              >
                {label}
                {value === key && (
                  <svg aria-hidden="true" viewBox="0 0 24 24" className={icon}>
                    <path d="M5 12l5 5 9-10" />
                  </svg>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
