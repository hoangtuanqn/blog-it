'use client';

import Link from 'next/link';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { TERM_POPOVER } from '@/config/constants';

type OpenTerm = { anchor: HTMLElement; slug: string; name: string; short: string };

const HIDDEN: CSSProperties = { visibility: 'hidden', top: 0, left: 0 };

function placeBelow(anchor: HTMLElement, popover: HTMLElement): CSSProperties {
  const { maxWidth, margin, gap } = TERM_POPOVER;
  const rect = anchor.getBoundingClientRect();
  const width = Math.min(maxWidth, window.innerWidth - margin * 2);
  const left = Math.min(Math.max(rect.left, margin), window.innerWidth - width - margin);
  const fitsBelow = rect.bottom + gap + popover.offsetHeight <= window.innerHeight;
  const top = fitsBelow ? rect.bottom + gap : Math.max(margin, rect.top - gap - popover.offsetHeight);
  return { top, left, width };
}

export function TermPopover() {
  const [open, setOpen] = useState<OpenTerm | null>(null);
  const [style, setStyle] = useState<CSSProperties>(HIDDEN);
  const popoverRef = useRef<HTMLDivElement>(null);

  const openRef = useRef<OpenTerm | null>(null);

  const close = useCallback((restoreFocus = false) => {
    const current = openRef.current;
    if (!current) return;
    openRef.current = null;
    current.anchor.setAttribute('aria-expanded', 'false');
    setOpen(null);
    if (restoreFocus) current.anchor.focus();
  }, []);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const term = target.closest<HTMLElement>('[data-term]');
      if (!term) {
        if (!popoverRef.current?.contains(target)) close();
        return;
      }
      const wasOpen = openRef.current?.anchor === term;
      close();
      if (wasOpen) return;
      const next = {
        anchor: term,
        slug: term.dataset.term ?? '',
        name: term.dataset.termName ?? '',
        short: term.dataset.short ?? '',
      };
      term.setAttribute('aria-expanded', 'true');
      openRef.current = next;
      setStyle(HIDDEN);
      setOpen(next);
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close(true);
    };
    const handleDismiss = () => close();

    document.addEventListener('click', handleClick);
    document.addEventListener('keydown', handleKey);
    window.addEventListener('scroll', handleDismiss, { passive: true });
    window.addEventListener('resize', handleDismiss);
    return () => {
      document.removeEventListener('click', handleClick);
      document.removeEventListener('keydown', handleKey);
      window.removeEventListener('scroll', handleDismiss);
      window.removeEventListener('resize', handleDismiss);
    };
  }, [close]);

  useLayoutEffect(() => {
    if (!open || !popoverRef.current) return;
    setStyle(placeBelow(open.anchor, popoverRef.current));
  }, [open]);

  // phần tử đang visibility:hidden không nhận focus được, nên chờ tới khi đã đặt vị trí
  useEffect(() => {
    if (style !== HIDDEN) popoverRef.current?.focus({ preventScroll: true });
  }, [style]);

  if (!open) return null;

  return (
    <div
      ref={popoverRef}
      role="dialog"
      aria-label={`Giải thích: ${open.name}`}
      tabIndex={-1}
      style={style}
      className="fixed z-50 max-w-xs rounded-lg border border-line bg-card px-3 py-2.5 text-[13px] leading-relaxed text-fg shadow-lg shadow-black/10 outline-none"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) close();
      }}
    >
      <p className="text-muted">
        <strong className="text-fg">{open.name}</strong>: {open.short}
      </p>
      <Link
        href={`/thuat-ngu/${open.slug}`}
        className="mt-1 inline-flex min-h-11 items-center text-accent underline underline-offset-4 lg:min-h-0"
      >
        Xem đầy đủ
      </Link>
    </div>
  );
}
