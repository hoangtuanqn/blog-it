import type { KeyboardEvent, MouseEvent, Ref } from 'react';

type Props = {
  left: number;
  loading: boolean;
  failed: boolean;
  onClick: () => void;
  /** Trang kế: bot đi theo link này, người dùng bấm thì tải thêm tại chỗ */
  href: string;
  ref?: Ref<HTMLAnchorElement>;
};

export function LoadMoreButton({ left, loading, failed, onClick, href, ref }: Props) {
  function load(e: MouseEvent | KeyboardEvent) {
    // Ctrl/Cmd/Shift/Alt + bấm vẫn chạy như một link bình thường
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (!loading) onClick();
  }

  return (
    <div className="mt-8 text-center">
      <a
        ref={ref}
        href={href}
        aria-disabled={loading}
        onClick={load}
        // nhìn như nút nên phím cách cũng phải bấm được
        onKeyDown={(e) => e.key === ' ' && load(e)}
        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-field px-6 text-sm font-semibold hover:border-accent hover:text-accent aria-disabled:cursor-wait aria-disabled:opacity-60"
      >
        {loading && (
          <span
            aria-hidden="true"
            className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none"
          />
        )}
        {loading ? 'Đang tải…' : `Tải thêm (còn ${left.toLocaleString('vi-VN')})`}
      </a>
      <p role="status" className="mt-2 text-sm text-muted">
        {failed && 'Không tải được, bấm lại để thử.'}
      </p>
    </div>
  );
}
