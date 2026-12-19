'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { useDismissOnOutsideOrEscape } from '@/hooks/useDismissOnOutsideOrEscape';
import { categoryHref, categoryLabel } from '@/lib/format';
import type { Category } from '@/lib/types';

export function CategorySwitcher({ current, categories }: { current: string; categories: Category[] }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  useDismissOnOutsideOrEscape(isOpen, boxRef, () => {
    if (boxRef.current?.contains(document.activeElement)) buttonRef.current?.focus();
    setIsOpen(false);
  });

  return (
    <div
      ref={boxRef}
      className="flex"
      onBlur={(e) => e.relatedTarget && !e.currentTarget.contains(e.relatedTarget) && setIsOpen(false)}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-label="Chọn chuyên mục khác"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
        className="-ml-1 grid h-11 w-8 place-items-center text-accent"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={isOpen ? 'rotate-180' : ''}
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      {isOpen && (
        <ul className="absolute left-9 top-full z-30 max-h-[60vh] w-48 overflow-y-auto py-1 rounded-lg border border-line bg-bg text-sm font-medium shadow-xl">
          {categories.map((c) => (
            <li key={c.name}>
              <Link
                href={categoryHref(c.name)}
                aria-current={c.name.toLowerCase() === current.toLowerCase() ? 'true' : undefined}
                onClick={() => setIsOpen(false)}
                className="flex min-h-11 items-center px-4 text-muted hover:bg-card hover:text-fg aria-[current=true]:font-semibold aria-[current=true]:text-accent"
              >
                {categoryLabel(c.name)}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
