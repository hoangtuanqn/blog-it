'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { categoryHref, categoryLabel } from '@/lib/format';
import type { Category } from '@/lib/types';

const on = 'text-fg border-b-2 border-accent py-5 -mb-px';
const off = 'hover:text-fg py-5 -mb-px';

export function MainNav({ categories }: { categories: Category[] }) {
  const p = usePathname();
  const groupRef = useRef<HTMLDivElement>(null);
  const [isDismissed, setIsDismissed] = useState(false);
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      const group = groupRef.current;
      if (group?.contains(document.activeElement)) group.querySelector('a')?.focus();
      setIsDismissed(true);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);
  const is = (s: string) => p === s || p.startsWith(`${s}/`);
  const topics = is('/topics');
  const series = is('/series');
  const about = is('/about');
  const interview = is('/phong-van');
  const posts = !topics && !series && !about && !interview;
  return (
    <nav
      aria-label="Menu chính"
      className="hidden lg:flex items-center gap-5 xl:gap-7 whitespace-nowrap text-sm font-medium text-muted"
    >
      <Link href="/" className={posts ? on : off}>
        Bài viết
      </Link>
      <div
        ref={groupRef}
        className="relative group"
        onMouseEnter={() => setIsDismissed(false)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setIsDismissed(false);
        }}
      >
        <Link
          href="/topics"
          className={`${topics ? 'text-fg' : 'hover:text-fg group-hover:text-fg'} flex items-center gap-1 py-5 -mb-px`}
        >
          Chủ đề
          <svg
            width="11"
            height="11"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            className="transition group-hover:rotate-180"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </Link>
        <div
          className={`${isDismissed ? 'hidden' : ''} invisible opacity-0 translate-y-1 group-hover:visible group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:visible group-focus-within:opacity-100 group-focus-within:translate-y-0 transition absolute left-0 top-full w-[30rem]`}
        >
          <div className="rounded-xl border border-line bg-bg shadow-lg shadow-black/10 p-2">
            <div className="grid grid-cols-2">
              {categories.map((c) => (
                <Link
                  key={c.name}
                  href={categoryHref(c.name)}
                  className="block rounded-lg px-3 py-2.5 hover:bg-card transition"
                >
                  <span className="flex items-baseline justify-between font-semibold text-fg">
                    {categoryLabel(c.name)}
                  </span>
                  <span className="block text-[0.8125rem] font-normal text-muted">{c.count} bài viết</span>
                </Link>
              ))}
            </div>
            <Link
              href="/topics"
              className="mt-1 block rounded-lg border-t border-line px-3 py-2.5 text-sm font-semibold text-accent hover:bg-card transition"
            >
              Xem tất cả chủ đề →
            </Link>
          </div>
        </div>
      </div>
      <Link href="/series" className={series ? on : off}>
        Series
      </Link>
      <Link href="/phong-van" className={interview ? on : off}>
        Phỏng vấn
      </Link>
      <Link href="/about" className={about ? on : off}>
        Về mình
      </Link>
    </nav>
  );
}
