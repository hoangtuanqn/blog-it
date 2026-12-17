'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

type Shot = { src: string; alt: string; caption: string };

const btn =
  'grid h-11 w-11 place-items-center rounded-full bg-black/60 text-white ring-1 ring-white/40 transition hover:bg-black/80 focus-visible:outline-white';

export function ImageLightbox() {
  const ref = useRef<HTMLDialogElement>(null);
  const [shots, setShots] = useState<Shot[]>([]);
  const [i, setI] = useState(0);
  const [zoom, setZoom] = useState(false);
  const touchX = useRef<number | null>(null);

  const open = shots.length > 0;
  const close = useCallback(() => {
    setShots([]);
    setZoom(false);
  }, []);
  const go = useCallback(
    (d: number) => {
      setZoom(false);
      setI((n) => (n + d + shots.length) % shots.length);
    },
    [shots.length],
  );

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const img = (e.target as HTMLElement).closest<HTMLImageElement>('.article img');
      if (!img) return;
      const all = [...document.querySelectorAll<HTMLImageElement>('.article img')];
      setShots(
        all.map((m) => ({
          src: m.currentSrc || m.src,
          alt: m.alt,
          caption: m.closest('figure')?.querySelector('figcaption')?.textContent ?? m.alt,
        })),
      );
      setI(all.indexOf(img));
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
    };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [open, go]);

  const cur = shots[i];
  return (
    <dialog
      ref={ref}
      onClose={close}
      onClick={(e) => e.target === ref.current && close()}
      aria-label="Xem ảnh"
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-black/95 p-0 text-white backdrop:bg-black/95"
    >
      {cur && (
        <div
          className="flex h-full flex-col"
          onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            const dx = e.changedTouches[0].clientX - (touchX.current ?? 0);
            if (!zoom && Math.abs(dx) > 60 && shots.length > 1) go(dx < 0 ? 1 : -1);
          }}
        >
          <div className="flex items-center justify-between gap-3 px-4 pb-2 pt-[max(1rem,env(safe-area-inset-top))] text-sm sm:px-6 sm:pt-5">
            <span aria-live="polite" className="rounded-full bg-white/10 px-3 py-1 font-mono">
              {i + 1} / {shots.length}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setZoom(!zoom)}
                aria-label={zoom ? 'Thu nhỏ' : 'Phóng to'}
                title={zoom ? 'Thu nhỏ' : 'Phóng to'}
                className={btn}
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="M20 20l-3.5-3.5M8 11h6" />
                  {!zoom && <path d="M11 8v6" />}
                </svg>
              </button>
              <button type="button" onClick={close} aria-label="Đóng" title="Đóng (Esc)" autoFocus className={btn}>
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                >
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>
          </div>
          <div
            className={`relative min-h-0 flex-1 px-4 sm:px-6 ${zoom ? 'overflow-auto' : 'overflow-hidden'}`}
            onClick={(e) => e.target === e.currentTarget && close()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={cur.src}
              alt={cur.alt}
              onClick={() => setZoom(!zoom)}
              className={
                zoom
                  ? 'mx-auto max-w-none cursor-zoom-out'
                  : 'mx-auto h-full w-full cursor-zoom-in rounded-lg object-contain'
              }
              style={zoom ? { width: '200%' } : undefined}
            />
            {shots.length > 1 && !zoom && (
              <>
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label="Ảnh trước"
                  className={`${btn} absolute left-4 top-1/2 sm:left-6 -translate-y-1/2`}
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  >
                    <path d="M15 5l-7 7 7 7" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label="Ảnh sau"
                  className={`${btn} absolute right-4 top-1/2 sm:right-6 -translate-y-1/2`}
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  >
                    <path d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </>
            )}
          </div>
          {cur.caption && (
            <p className="px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 text-center text-sm text-white/80 sm:px-6">
              {cur.caption}
            </p>
          )}
        </div>
      )}
    </dialog>
  );
}
