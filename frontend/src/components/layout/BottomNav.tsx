'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { SavedCount } from './SavedCount';

export const TABS = [
  { href: '/', label: 'Bài viết', d: 'M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1V11z' },
  { href: '/topics', label: 'Chủ đề', d: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z' },
  { href: '/phong-van', label: 'Phỏng vấn', d: 'M4 4h16v12H9l-5 4V4zM9 9h6M9 12h4' },
  { href: '/series', label: 'Series', d: 'M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5' },
  { href: '/saved', label: 'Đã lưu', d: 'M6 3h12v18l-6-4-6 4V3z', badge: true },
  { href: '/about', label: 'Về mình', d: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0' },
] as const;

export function BottomNav() {
  const path = usePathname();
  return (
    <nav
      id="bottomnav"
      aria-label="Menu chính"
      className="lg:hidden fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg/95 backdrop-blur pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="mx-auto flex max-w-lg">
        {TABS.map((t) => {
          const on = t.href === '/' ? path === '/' : path.startsWith(t.href);
          return (
            <li key={t.href} className="flex-1">
              <Link
                href={t.href}
                aria-current={on ? 'page' : undefined}
                className={`relative flex min-h-14 flex-col items-center justify-center gap-1 text-[0.65625rem] font-medium whitespace-nowrap transition min-[360px]:text-[0.6875rem] [@media(max-height:500px)]:min-h-11 [@media(max-height:500px)]:flex-row [@media(max-height:500px)]:gap-1.5 ${on ? 'text-accent' : 'text-muted hover:text-fg'}`}
              >
                <span className="relative">
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d={t.d} />
                  </svg>
                  {'badge' in t && <SavedCount />}
                </span>
                {t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
