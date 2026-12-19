'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { categoryHref, categoryLabel } from '@/lib/format';
import type { Category } from '@/lib/types';

const LINK_CLASS =
  'flex h-12 items-center border-b-2 border-transparent hover:text-fg focus-visible:-outline-offset-2 aria-[current=page]:border-accent aria-[current=page]:text-fg';

export function CategoryNav({ categories }: { categories: Category[] }) {
  const path = usePathname();
  return (
    <nav aria-label="Chuyên mục bài viết" className="max-w-7xl mx-auto px-4">
      <ul className="flex gap-5 xl:gap-7 overflow-x-auto whitespace-nowrap text-sm font-medium text-muted [scrollbar-width:none]">
        <li>
          <Link href="/" aria-label="Trang chủ" aria-current={path === '/' ? 'page' : undefined} className={LINK_CLASS}>
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 3 2 12h3v9h5v-6h4v6h5v-9h3z" />
            </svg>
          </Link>
        </li>
        {categories.map((c) => (
          <li key={c.name}>
            <Link
              href={categoryHref(c.name)}
              data-cat={c.name.toLowerCase()}
              aria-current={path === categoryHref(c.name) ? 'page' : undefined}
              className={LINK_CLASS}
            >
              {categoryLabel(c.name)}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
