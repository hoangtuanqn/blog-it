'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { SearchBox } from './SearchBox';
import type { SearchData } from './searchIndex';

export function MobileNav({ part, search }: { part: 'button' | 'panel'; search?: SearchData }) {
  return part === 'button' ? <BurgerButton /> : <Panel search={search!} />;
}

// Hai phần nằm ở hai chỗ khác nhau trong header nên chia sẻ trạng thái bằng sự kiện.
function BurgerButton() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = (e: Event) => setOpen((e as CustomEvent<boolean>).detail);
    window.addEventListener('mnav', on);
    return () => window.removeEventListener('mnav', on);
  }, []);
  return (
    <button
      id="burger"
      type="button"
      aria-label="Tìm kiếm"
      aria-expanded={open}
      aria-controls="mnav"
      onClick={() => window.dispatchEvent(new CustomEvent('mnav', { detail: !open }))}
      className="md:hidden w-9 h-9 grid place-items-center rounded-full text-muted hover:bg-card"
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      >
        <circle cx="11" cy="11" r="7" />
        <path d="M20 20l-4-4" />
      </svg>
    </button>
  );
}

function Panel({ search }: { search: SearchData }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const panelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (open) panelRef.current?.querySelector('input')?.focus();
  }, [open]);
  useEffect(() => {
    const on = (e: Event) => setOpen((e as CustomEvent<boolean>).detail);
    window.addEventListener('mnav', on);
    return () => window.removeEventListener('mnav', on);
  }, []);
  useEffect(() => {
    window.dispatchEvent(new CustomEvent('mnav', { detail: false }));
  }, [pathname]);
  return (
    <div
      ref={panelRef}
      id="mnav"
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || e.defaultPrevented) return;
        window.dispatchEvent(new CustomEvent('mnav', { detail: false }));
        document.getElementById('burger')?.focus();
      }}
      className={`${open ? '' : 'hidden'} md:hidden border-t border-line bg-bg px-4 pb-3 text-sm font-medium`}
    >
      <SearchBox
        data={search}
        formClassName="md:hidden py-3"
        inputClassName="w-full rounded-full bg-card border border-field px-4 py-2.5 outline-none focus:border-accent"
      />
    </div>
  );
}
