'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { NAV_ITEMS } from '@/config/constants';

export function MainNav() {
  const path = usePathname();
  return (
    <nav aria-label="Menu chính" className="hidden lg:block">
      <ul className="flex gap-5 xl:gap-7 whitespace-nowrap text-sm font-medium text-muted">
        {NAV_ITEMS.filter((item) => !('desktop' in item)).map(({ href, label }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={path === href || path.startsWith(`${href}/`) ? 'page' : undefined}
              className="flex h-16 items-center border-b-2 border-transparent hover:text-fg aria-[current=page]:border-accent aria-[current=page]:text-fg"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
