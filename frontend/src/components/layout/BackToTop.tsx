'use client';

import { BACK_TO_TOP_DURATION_MS, BACK_TO_TOP_REVEAL_SCROLL_PX } from '@/config/constants';
import { useScrolledPast } from '@/hooks/useScrolledPast';

// tự chạy từng khung hình vì cuộn mượt của trình duyệt có thể bị ngắt giữa đường, dừng trước khi tới đầu trang
function scrollToTop() {
  const from = scrollY;
  const duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : BACK_TO_TOP_DURATION_MS;
  const start = performance.now();
  const step = (now: number) => {
    const t = duration ? Math.min(1, Math.max(0, (now - start) / duration)) : 1;
    const eased = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
    scrollTo({ top: from * (1 - eased), behavior: 'instant' });
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

export function BackToTop() {
  const visible = useScrolledPast(BACK_TO_TOP_REVEAL_SCROLL_PX);

  return (
    <button
      id="to-top"
      type="button"
      inert={!visible}
      onClick={scrollToTop}
      aria-label="Lên đầu trang"
      title="Lên đầu trang"
      className="fixed right-4 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] lg:right-8 lg:bottom-8 z-40 grid h-12 w-12 place-items-center rounded-full border border-line bg-card text-fg shadow-lg transition duration-300 hover:border-accent hover:bg-accent hover:text-onacc [&[inert]]:translate-y-3 [&[inert]]:opacity-0"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="h-5 w-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
      >
        <path d="M12 19V5M5 12l7-7 7 7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}
