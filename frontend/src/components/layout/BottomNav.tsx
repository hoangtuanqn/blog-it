'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { SavedCount } from './SavedCount';
import { NAV_ITEMS } from '@/config/constants';

export function BottomNav() {
  const path = usePathname();
  return (
    <nav
      id="bottomnav"
      aria-label="Menu chính"
      className="lg:hidden fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg/95 backdrop-blur pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="mx-auto flex max-w-lg">
        {NAV_ITEMS.filter((item) => !('bottom' in item)).map((t) => {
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
