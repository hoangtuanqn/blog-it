import type { Ref } from 'react';

type Props = { left: number; loading: boolean; failed: boolean; onClick: () => void; ref?: Ref<HTMLButtonElement> };

export function LoadMoreButton({ left, loading, failed, onClick, ref }: Props) {
  return (
    <div className="mt-8 text-center">
      <button
        ref={ref}
        type="button"
        disabled={loading}
        onClick={onClick}
        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-field px-6 text-sm font-semibold hover:border-accent hover:text-accent disabled:cursor-wait disabled:opacity-60"
      >
        {loading && (
          <span
            aria-hidden="true"
            className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none"
          />
        )}
        {loading ? 'Đang tải…' : `Tải thêm (còn ${left.toLocaleString('vi-VN')})`}
      </button>
      <p role="status" className="mt-2 text-sm text-muted">
        {failed && 'Không tải được, bấm lại để thử.'}
      </p>
    </div>
  );
}
