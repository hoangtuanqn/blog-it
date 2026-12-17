'use client';

import { API_BASE_PATH, API_ROUTES } from '@/config/constants';
import { track } from '@/lib/track';
import type { Ad } from '@/lib/types';

export function AdSlot({ ad }: { ad: Ad }) {
  function count() {
    navigator.sendBeacon(`${API_BASE_PATH}${API_ROUTES.adClick(ad.id)}`);
    track('affiliate_click', { ad: ad.title });
  }

  return (
    <aside aria-label="Quảng cáo" className="not-prose my-10">
      <p className="mb-2 text-xs text-muted">Quảng cáo · Mình nhận hoa hồng nếu bạn mua qua liên kết này</p>
      <a
        href={ad.link}
        target="_blank"
        rel="sponsored nofollow noopener"
        onClick={count}
        onAuxClick={count}
        className="block overflow-hidden rounded-xl border border-line transition hover:border-accent"
      >
        {/* data-no-zoom: bấm banner phải mở link, không phóng to như ảnh trong bài */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          data-no-zoom
          src={ad.image}
          alt={ad.title}
          width={1200}
          height={630}
          loading="lazy"
          className="h-auto w-full"
        />
      </a>
    </aside>
  );
}
