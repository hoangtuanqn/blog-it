'use client';

import Link from 'next/link';
import { TABS } from '@/components/layout/BottomNav';
import { Logo } from '@/components/layout/Logo';
import { MENU_ANIMATION_MS } from '@/config/constants';
import { categoryHref, categoryLabel } from '@/lib/format';
import type { Category } from '@/lib/types';

const MENU_ID = 'site-menu';
const HEADING_CLASS = 'px-4 pt-5 pb-2 font-mono text-xs font-bold uppercase tracking-wider text-muted';
const ICON_BUTTON_CLASS = 'grid h-11 w-11 shrink-0 place-items-center rounded-full text-muted hover:bg-card';

function slide(dialog: HTMLDialogElement, direction: 'normal' | 'reverse') {
  const duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : MENU_ANIMATION_MS;
  const options: KeyframeAnimationOptions = { duration, direction, easing: 'ease-in-out', fill: 'both' };
  dialog.animate([{ opacity: 0 }, { opacity: 1 }], { ...options, pseudoElement: '::backdrop' });
  return dialog.animate([{ transform: 'translateX(-100%)' }, { transform: 'none' }], options);
}

function openMenu() {
  const dialog = document.getElementById(MENU_ID) as HTMLDialogElement;
  dialog.getAnimations({ subtree: true }).forEach((animation) => animation.cancel());
  dialog.showModal();
  slide(dialog, 'normal');
}

async function closeMenu(dialog: HTMLDialogElement) {
  await slide(dialog, 'reverse').finished;
  dialog.close();
}

function Icon({ d, size = 22 }: { d: string; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={d} />
    </svg>
  );
}

export function SiteMenuButton({ className = '' }: { className?: string }) {
  return (
    <button
      type="button"
      aria-label="Mở menu"
      aria-haspopup="dialog"
      onClick={openMenu}
      className={`${ICON_BUTTON_CLASS} ${className}`}
    >
      <Icon d="M3 6h18M3 12h18M3 18h18" />
    </button>
  );
}

export function SiteMenu({ categories }: { categories: Category[] }) {
  return (
    <dialog
      id={MENU_ID}
      aria-label="Menu"
      // phím Esc đóng ngay lập tức nên phải chặn lại để còn chạy hiệu ứng
      onCancel={(e) => {
        e.preventDefault();
        void closeMenu(e.currentTarget);
      }}
      // bấm vào link hoặc nền mờ (chính thẻ dialog) thì đóng
      onClick={(e) => {
        if (e.target === e.currentTarget || (e.target as HTMLElement).closest('a')) void closeMenu(e.currentTarget);
      }}
      className="m-0 h-dvh max-h-none w-80 max-w-[85vw] border-r border-line bg-bg p-0 text-fg backdrop:bg-black/50"
    >
      <div className="min-h-full pb-6">
        {/* nút đóng nằm đúng chỗ nút mở để ngón tay không phải di chuyển */}
        <div className="sticky top-0 flex h-16 items-center gap-2 border-b border-line bg-bg px-2">
          <button
            type="button"
            aria-label="Đóng menu"
            onClick={(e) => void closeMenu(e.currentTarget.closest('dialog')!)}
            className={ICON_BUTTON_CLASS}
          >
            <Icon d="M6 6l12 12M18 6 6 18" />
          </button>
          <Logo />
        </div>

        <p className={HEADING_CLASS}>Chuyên mục bài viết</p>
        <ul className="px-2">
          {categories.map((c) => (
            <li key={c.name}>
              <Link
                href={categoryHref(c.name)}
                className="flex min-h-12 items-center justify-between rounded-lg px-3 hover:bg-card"
              >
                {categoryLabel(c.name)}
                <span className="text-sm text-muted">
                  {c.count}
                  <span className="sr-only"> bài viết</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <p className={HEADING_CLASS}>Khám phá</p>
        <ul className="px-2">
          {TABS.map((tab) => (
            <li key={tab.href}>
              <Link href={tab.href} className="flex min-h-12 items-center gap-3 rounded-lg px-3 hover:bg-card">
                <span className="text-muted">
                  <Icon d={tab.d} size={20} />
                </span>
                {tab.href === '/' ? 'Trang chủ' : tab.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </dialog>
  );
}
