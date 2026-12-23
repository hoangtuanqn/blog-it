'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FaMugHot, FaXmark } from 'react-icons/fa6';
import { STORAGE_KEYS } from '@/config/constants';
import { useSnooze } from '@/hooks/useStorage';

const PATH = '/moi-ca-phe';
const HIDE_MS = 24 * 60 * 60 * 1000;

export function CoffeeButton() {
  const path = usePathname();
  const [hidden, snooze] = useSnooze(STORAGE_KEYS.coffeeHiddenUntil, HIDE_MS);
  if (path === PATH || hidden) return null;
  return (
    <div className="fixed left-4 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] lg:left-8 lg:bottom-8 z-40 flex h-12 items-center overflow-hidden rounded-full border border-line bg-card shadow-lg">
      <Link
        href={PATH}
        prefetch={false}
        aria-label="Mời mình ly cà phê"
        title="Mời mình ly cà phê"
        className="inline-flex h-full items-center gap-2 pl-4 pr-3 text-fg transition hover:text-accent"
      >
        <FaMugHot aria-hidden="true" className="size-5 text-accent" />
        <span className="hidden text-sm font-bold lg:inline">Mời mình ly cà phê</span>
      </Link>
      <span aria-hidden="true" className="h-5 w-px bg-line" />
      <button
        type="button"
        onClick={snooze}
        aria-label="Ẩn nút mời cà phê trong 24 giờ"
        title="Ẩn trong 24 giờ"
        className="grid h-full w-11 cursor-pointer place-items-center pr-1 text-muted transition hover:text-accent"
      >
        <FaXmark aria-hidden="true" className="size-4" />
      </button>
    </div>
  );
}
