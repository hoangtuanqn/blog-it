import { useEffect, useState, type ReactNode } from 'react';
import { SparkleIcon } from './SparkleIcon';

type ButtonProps = { ready: boolean; loading: boolean; onClick: () => void };

/** Nút icon “tìm thông minh” có chấm Mới và tooltip; dùng chung cho mọi nơi có tìm bằng AI. */
const NUDGE_MS = 3500;

export function SmartIconButton({ ready, loading, onClick }: ButtonProps) {
  const tip = ready ? 'Tìm thông minh bằng AI' : 'Gõ việc bạn cần làm, rồi bấm để AI tìm giúp';
  // cảm ứng không có rê chuột nên chạm khi chưa gõ gì thì nhắc ngay, rồi tự tắt
  const [nudge, setNudge] = useState(false);
  useEffect(() => {
    if (!nudge) return;
    const timer = setTimeout(() => setNudge(false), NUDGE_MS);
    return () => clearTimeout(timer);
  }, [nudge]);

  return (
    <div className="group relative shrink-0">
      <button
        type="button"
        aria-label={tip}
        aria-disabled={!ready || loading}
        onClick={() => (ready ? !loading && onClick() : setNudge(true))}
        className="relative flex h-11 min-w-11 items-center justify-center gap-1 rounded-lg px-2.5 text-accent transition hover:bg-card aria-disabled:cursor-not-allowed aria-disabled:text-muted"
      >
        {loading ? (
          <span
            aria-hidden="true"
            className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none"
          />
        ) : (
          <SparkleIcon />
        )}
        <span aria-hidden="true" className="hidden text-xs font-bold pointer-coarse:inline">
          AI
        </span>
        <span aria-hidden="true" className="absolute right-1 top-2 flex size-2">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-75 motion-reduce:animate-none" />
          <span className="relative inline-flex size-2 rounded-full bg-accent" />
        </span>
      </button>
      <span
        role="tooltip"
        data-nudge={nudge}
        className="pointer-events-none absolute right-0 top-full z-30 mt-1 w-max max-w-56 rounded-lg bg-fg px-2.5 py-1.5 text-xs text-bg opacity-0 shadow-lg transition group-has-focus-visible:opacity-100 pointer-fine:group-hover:opacity-100 data-[nudge=true]:opacity-100"
      >
        <span className="font-semibold">Mới · </span>
        {tip}
      </span>
    </div>
  );
}

/** Khung kết quả tìm thông minh: tiêu đề nhỏ và nút đóng. */
export function SmartFrame({ onClose, children }: { onClose: () => void; children: ReactNode }) {
  return (
    <section
      aria-label="Kết quả tìm thông minh"
      className="mb-4 overflow-hidden rounded-xl border border-accent/40 bg-bg shadow-md shadow-accent/10"
    >
      <div className="flex items-center gap-2 bg-accent/10 px-3 py-2 text-sm font-semibold">
        <span className="text-accent">
          <SparkleIcon />
        </span>
        Tìm thông minh
        <button
          type="button"
          aria-label="Đóng kết quả tìm thông minh"
          onClick={onClose}
          className="ml-auto grid size-11 place-items-center rounded-lg text-muted hover:bg-bg hover:text-fg pointer-fine:size-8"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 fill-none stroke-current stroke-2">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>
      <div role="status">{children}</div>
    </section>
  );
}
