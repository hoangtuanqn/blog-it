'use client';

import Image from 'next/image';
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

// ảnh người do AI tạo, không phải người thật
export const INTERVIEWER_PHOTO = '/assets/interviewer.jpg';

export function InterviewerAvatar({ className = 'h-24 w-24' }: { className?: string }) {
  return (
    <Image
      src={INTERVIEWER_PHOTO}
      alt="Người phỏng vấn (nhân vật AI)"
      width={384}
      height={384}
      className={`shrink-0 rounded-full object-cover ${className}`}
    />
  );
}

/** Vạch nhấp nhô cạnh tên khi người phỏng vấn đang nói. */
export function Speaking() {
  return (
    <span className="call-bars flex h-3 items-center gap-0.5" aria-hidden="true">
      {[0, 0.25, 0.1].map((delay) => (
        <span key={delay} className="h-full w-0.5 rounded-full bg-[#8ab4f8]" style={{ animationDelay: `${delay}s` }} />
      ))}
    </span>
  );
}

/** Ba chấm như lúc đối phương đang nghĩ. */
export function Dots() {
  return (
    <span className="call-bars flex h-2 items-center gap-1" aria-hidden="true">
      {[0, 0.2, 0.4].map((delay) => (
        <span key={delay} className="h-2 w-2 rounded-full bg-white/80" style={{ animationDelay: `${delay}s` }} />
      ))}
    </span>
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
