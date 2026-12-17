'use client';

import { useEffect, useRef, type ReactNode } from 'react';

const ICONS = {
  mic: 'M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z M5 11a7 7 0 0 0 14 0 M12 18v3',
  camera: 'M3 7h11v10H3z M14 11l7-4v10l-7-4',
  cameraOff: 'M3 7h11v10H3z M14 11l7-4v10l-7-4 M3 3l18 18',
  sound: 'M4 9v6h4l5 4V5L8 9z M16.500 9a4 4 0 0 1 0 6 M19 6.500a8 8 0 0 1 0 11',
  muted: 'M4 9v6h4l5 4V5L8 9z M17 9l5 6 M22 9l-5 6',
  keyboard: 'M3 6h18v12H3z M7 10h.01 M12 10h.01 M17 10h.01 M8 14h8',
  leave: 'M3 15c5-6 13-6 18 0l-2.500 3-3.500-2v-3c-2-.700-4-.700-6 0v3l-3.500 2z',
};

export function Icon({ name }: { name: keyof typeof ICONS }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-6 w-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={ICONS[name]} />
    </svg>
  );
}

/** Nút tròn trên thanh điều khiển cuộc gọi. */
export function RoundButton({
  label,
  pressed,
  onClick,
  children,
}: {
  label: string;
  pressed?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={pressed}
      onClick={onClick}
      className={`grid h-12 w-12 shrink-0 place-items-center rounded-full transition ${pressed ? 'bg-white text-slate-900' : 'bg-white/15 text-white hover:bg-white/25'}`}
    >
      {children}
    </button>
  );
}

/** Góc làm việc sau lưng người phỏng vấn, để khung hình giống cuộc gọi thật. */
export function Office() {
  return (
    <svg
      viewBox="0 0 400 260"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      <rect width="400" height="260" fill="#1d3a4f" />
      <rect x="24" y="22" width="112" height="130" rx="4" fill="#8fc7d8" />
      <path d="M80 22v130 M24 86h112" stroke="#1d3a4f" strokeWidth="6" />
      <path d="M36 152v-38h18v38z M60 152v-58h22v58z M96 152v-46h26v46z" fill="#5f9fb6" />
      <rect x="272" y="62" width="112" height="7" fill="#c8955c" />
      <rect x="272" y="124" width="112" height="7" fill="#c8955c" />
      <path d="M284 62V30h12v32z M300 62V36h10v26z M314 62l8-30 11 3-8 27z" fill="#e0a43a" />
      <path d="M288 124V96h14v28z M306 124v-22h10v22z" fill="#6cc4a1" />
      <path d="M352 124v-18h18v18z" fill="#c4694f" />
      <path d="M361 106c-14-8-14-22-4-28 2 10 6 12 4 28 2-16 8-22 16-22 0 14-6 20-16 22z" fill="#4f9f6e" />
      <rect y="226" width="400" height="34" fill="#132a3a" />
    </svg>
  );
}

/** Khung hình của chính người dùng; không bật camera thì hiện chữ "Bạn". */
export function SelfView({ stream }: { stream: MediaStream | null }) {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (video.current) video.current.srcObject = stream;
  }, [stream]);
  return (
    <div className="grid h-full w-full place-items-center bg-slate-800">
      {stream ? (
        <video ref={video} autoPlay muted playsInline className="h-full w-full -scale-x-100 object-cover" />
      ) : (
        <span className="grid h-14 w-14 place-items-center rounded-full bg-white/15 text-sm font-bold">Bạn</span>
      )}
    </div>
  );
}

/** Vạch âm lượng: người dùng thấy micro đang nghe mình. */
export function LevelBars({ level }: { level: number }) {
  return (
    <span className="flex h-5 items-center gap-0.5" aria-hidden="true">
      {[0.6, 1, 0.8, 1, 0.6].map((weight, i) => (
        <span
          key={i}
          className="w-1 rounded-full bg-emerald-400 transition-[height] duration-100"
          style={{ height: `${Math.max(0.15, Math.min(1, level * weight * 1.5)) * 100}%` }}
        />
      ))}
    </span>
  );
}
