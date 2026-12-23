import type { MouseEvent, ReactNode, Ref } from 'react';

type Props = {
  left: number;
  loading: boolean;
  failed: boolean;
  onClick: () => void;
  /** Có thì nút là link thật: bot đi theo được, người dùng bấm vẫn tải thêm tại chỗ */
  href?: string;
  ref?: Ref<HTMLElement>;
};

const STYLE =
  'inline-flex min-h-11 items-center gap-2 rounded-full border border-field px-6 text-sm font-semibold hover:border-accent hover:text-accent';

export function LoadMoreButton({ left, loading, failed, onClick, href, ref }: Props) {
  const content: ReactNode = (
    <>
      {loading && (
        <span
          aria-hidden="true"
          className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none"
        />
      )}
      {loading ? 'Đang tải…' : `Tải thêm (còn ${left.toLocaleString('vi-VN')})`}
    </>
  );

  function follow(e: MouseEvent) {
    // Ctrl/Cmd/Shift + bấm vẫn mở tab mới như một link bình thường
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    if (!loading) onClick();
  }

  return (
    <div className="mt-8 text-center">
      {href ? (
        <a
          ref={ref as Ref<HTMLAnchorElement>}
          href={href}
          aria-disabled={loading}
          onClick={follow}
          className={`${STYLE} aria-disabled:cursor-wait aria-disabled:opacity-60`}
        >
          {content}
        </a>
      ) : (
        <button
          ref={ref as Ref<HTMLButtonElement>}
          type="button"
          disabled={loading}
          onClick={onClick}
          className={`${STYLE} disabled:cursor-wait disabled:opacity-60`}
        >
          {content}
        </button>
      )}
      <p role="status" className="mt-2 text-sm text-muted">
        {failed && 'Không tải được, bấm lại để thử.'}
      </p>
    </div>
  );
}
