'use client';

import { useEffect, useRef, useState } from 'react';

/** Đồng hồ đếm ngược dạng vòng; hết giờ thì gọi onExpire một lần. */
export function Countdown({ seconds, onExpire }: { seconds: number; onExpire: () => void }) {
  const [left, setLeft] = useState(seconds);
  const expire = useRef(onExpire);
  useEffect(() => {
    expire.current = onExpire;
  });
  useEffect(() => {
    // tính theo mốc giờ thật vì tab chạy nền bị trình duyệt bóp nhịp
    const end = Date.now() + seconds * 1000;
    const timer = setInterval(() => {
      const rest = Math.max(0, Math.round((end - Date.now()) / 1000));
      setLeft(rest);
      if (rest) return;
      clearInterval(timer);
      expire.current();
    }, 500);
    return () => clearInterval(timer);
  }, [seconds]);

  return (
    <span
      role="timer"
      className={`relative grid h-16 w-16 shrink-0 place-items-center ${left <= 20 ? 'text-rose-400' : 'text-sun'}`}
    >
      <svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90" aria-hidden="true">
        <circle cx="18" cy="18" r="16" fill="none" strokeWidth="3" className="stroke-white/15" />
        <circle
          cx="18"
          cy="18"
          r="16"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          pathLength={seconds}
          strokeDasharray={`${left} ${seconds}`}
        />
      </svg>
      <span className="text-sm font-bold tabular-nums">
        {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
      </span>
    </span>
  );
}
