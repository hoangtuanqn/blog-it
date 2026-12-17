'use client';

import { useCallback, useRef, useState } from 'react';
import { LightboxIcon } from '@/components/post/LightboxIcon';
import { SWIPE_THRESHOLD_PX } from '@/config/constants';
import { useArrowKeyNavigation } from '@/hooks/useArrowKeyNavigation';
import { useArticleImageClick, type Shot } from '@/hooks/useArticleImageClick';
import { useModalDialog } from '@/hooks/useModalDialog';

const CONTROL_BUTTON_CLASS =
  'grid h-11 w-11 place-items-center rounded-full bg-black/60 text-white ring-1 ring-white/40 transition hover:bg-black/80 focus-visible:outline-white';

export function ImageLightbox() {
  const [shots, setShots] = useState<Shot[]>([]);
  const [index, setIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const isOpen = shots.length > 0;
  const dialogRef = useModalDialog(isOpen);

  const close = useCallback(() => {
    setShots([]);
    setIsZoomed(false);
  }, []);
  const open = useCallback((nextShots: Shot[], startIndex: number) => {
    setShots(nextShots);
    setIndex(startIndex);
  }, []);
  const step = useCallback(
    (direction: 1 | -1) => {
      setIsZoomed(false);
      setIndex((n) => (n + direction + shots.length) % shots.length);
    },
    [shots.length],
  );
  const showPrevious = useCallback(() => step(-1), [step]);
  const showNext = useCallback(() => step(1), [step]);

  useArticleImageClick(open);
  useArrowKeyNavigation(isOpen, showPrevious, showNext);

  function handleTouchEnd(e: React.TouchEvent) {
    const deltaX = e.changedTouches[0].clientX - (touchStartX.current ?? 0);
    const isSwipe = Math.abs(deltaX) > SWIPE_THRESHOLD_PX;
    if (!isZoomed && isSwipe && shots.length > 1) step(deltaX < 0 ? 1 : -1);
  }

  const current = shots[index];
  const canNavigate = shots.length > 1 && !isZoomed;

  return (
    <dialog
      ref={dialogRef}
      onClose={close}
      onClick={(e) => e.target === dialogRef.current && close()}
      aria-label="Xem ảnh"
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-black/95 p-0 text-white backdrop:bg-black/95"
    >
      {current && (
        <div
          className="flex h-full flex-col"
          onTouchStart={(e) => (touchStartX.current = e.touches[0].clientX)}
          onTouchEnd={handleTouchEnd}
        >
          <div className="flex items-center justify-between gap-3 px-4 pb-2 pt-[max(1rem,env(safe-area-inset-top))] text-sm sm:px-6 sm:pt-5">
            <span aria-live="polite" className="rounded-full bg-white/10 px-3 py-1 font-mono">
              {index + 1} / {shots.length}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setIsZoomed(!isZoomed)}
                aria-label={isZoomed ? 'Thu nhỏ' : 'Phóng to'}
                title={isZoomed ? 'Thu nhỏ' : 'Phóng to'}
                className={CONTROL_BUTTON_CLASS}
              >
                <LightboxIcon strokeWidth={2}>
                  <circle cx="11" cy="11" r="7" />
                  <path d="M20 20l-3.5-3.5M8 11h6" />
                  {!isZoomed && <path d="M11 8v6" />}
                </LightboxIcon>
              </button>
              <button
                type="button"
                onClick={close}
                aria-label="Đóng"
                title="Đóng (Esc)"
                autoFocus
                className={CONTROL_BUTTON_CLASS}
              >
                <LightboxIcon>
                  <path d="M6 6l12 12M18 6L6 18" />
                </LightboxIcon>
              </button>
            </div>
          </div>
          <div
            className={`relative min-h-0 flex-1 px-4 sm:px-6 ${isZoomed ? 'overflow-auto' : 'overflow-hidden'}`}
            onClick={(e) => e.target === e.currentTarget && close()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={current.src}
              alt={current.alt}
              onClick={() => setIsZoomed(!isZoomed)}
              className={
                isZoomed
                  ? 'mx-auto max-w-none cursor-zoom-out'
                  : 'mx-auto h-full w-full cursor-zoom-in rounded-lg object-contain'
              }
              style={isZoomed ? { width: '200%' } : undefined}
            />
            {canNavigate && (
              <>
                <button
                  type="button"
                  onClick={showPrevious}
                  aria-label="Ảnh trước"
                  className={`${CONTROL_BUTTON_CLASS} absolute left-4 top-1/2 sm:left-6 -translate-y-1/2`}
                >
                  <LightboxIcon>
                    <path d="M15 5l-7 7 7 7" />
                  </LightboxIcon>
                </button>
                <button
                  type="button"
                  onClick={showNext}
                  aria-label="Ảnh sau"
                  className={`${CONTROL_BUTTON_CLASS} absolute right-4 top-1/2 sm:right-6 -translate-y-1/2`}
                >
                  <LightboxIcon>
                    <path d="M9 5l7 7-7 7" />
                  </LightboxIcon>
                </button>
              </>
            )}
          </div>
          {current.caption && (
            <p className="px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 text-center text-sm text-white/80 sm:px-6">
              {current.caption}
            </p>
          )}
        </div>
      )}
    </dialog>
  );
}
