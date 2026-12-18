'use client';

import { API_BASE_PATH, API_ROUTES } from '@/config/constants';
import { track } from '@/lib/track';
import type { Ad } from '@/lib/types';

export function AdSlot({ ad, wide }: { ad: Ad; wide?: boolean }) {
  function count() {
    navigator.sendBeacon(`${API_BASE_PATH}${API_ROUTES.adClick(ad.id)}`);
    track('affiliate_click', { ad: ad.title });
  }

  return (
    <aside aria-label="Quảng cáo" className="not-prose my-10 border-b border-line pb-6">
      <p className="mb-3 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-muted before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">
        Quảng cáo
      </p>
      <a
        href={ad.link}
        target="_blank"
        rel="sponsored nofollow noopener"
        onClick={count}
        onAuxClick={count}
        className="mx-auto block w-fit overflow-hidden rounded-xl border border-line transition hover:border-accent"
      >
        {/* data-no-zoom: bấm banner phải mở link, không phóng to như ảnh trong bài */}
        <picture>
          {wide && <source media="(min-width: 640px)" srcSet={ad.image_wide} />}
          <img
            data-no-zoom
            src={ad.image}
            alt={ad.title}
            loading="lazy"
            className="block h-auto max-h-96 w-auto max-w-full"
          />
        </picture>
      </a>
    </aside>
  );
}
