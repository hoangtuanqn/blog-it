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
    <div className="fixed left-4 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] lg:left-8 lg:bottom-8 z-40">
      <Link
        href={PATH}
        prefetch={false}
        aria-label="Mời mình ly cà phê"
        title="Mời mình ly cà phê"
        className="inline-flex h-12 min-w-12 items-center justify-center gap-2 rounded-full border border-line bg-card text-fg shadow-lg transition hover:border-accent hover:text-accent lg:px-5"
      >
        <FaMugHot aria-hidden="true" className="size-5 text-accent" />
        <span className="hidden text-sm font-bold lg:inline">Mời mình ly cà phê</span>
      </Link>
      <button
        type="button"
        onClick={snooze}
        aria-label="Ẩn nút mời cà phê trong 24 giờ"
        title="Ẩn trong 24 giờ"
        className="group absolute -top-7 -right-7 grid size-11 cursor-pointer place-items-center"
      >
        <span className="grid size-6 place-items-center rounded-full border border-line bg-card text-muted shadow group-hover:border-accent group-hover:text-accent">
          <FaXmark aria-hidden="true" className="size-3.5" />
        </span>
      </button>
    </div>
  );
}
