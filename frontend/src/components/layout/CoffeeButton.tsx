'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FaMugHot } from 'react-icons/fa6';

const PATH = '/moi-ca-phe';

export function CoffeeButton() {
  if (usePathname() === PATH) return null;
  return (
    <Link
      href={PATH}
      prefetch={false}
      aria-label="Mời mình ly cà phê"
      title="Mời mình ly cà phê"
      className="fixed left-4 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] lg:left-8 lg:bottom-8 z-40 inline-flex h-12 min-w-12 items-center justify-center gap-2 rounded-full border border-line bg-card text-fg shadow-lg transition hover:border-accent hover:text-accent lg:px-5"
    >
      <FaMugHot aria-hidden="true" className="size-5 text-accent" />
      <span className="hidden text-sm font-bold lg:inline">Mời mình ly cà phê</span>
    </Link>
  );
}
