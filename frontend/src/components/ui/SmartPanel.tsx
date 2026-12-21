import type { ReactNode } from 'react';
import { NewBadge } from './NewBadge';
import { SparkleIcon } from './SparkleIcon';

type Action = { label: string; loading: boolean; disabled?: boolean; onClick: () => void };

type Props = {
  subtitle: string;
  /** Không truyền nghĩa là đã có kết quả nên ẩn nút */
  action?: Action;
  hint?: string;
  children?: ReactNode;
};

/** Thanh “Tìm kiếm thông minh” dùng chung cho trang kết quả, Kho repo và AI Templates. */
export function SmartPanel({ subtitle, action, hint, children }: Props) {
  return (
    <section
      aria-labelledby="ask-title"
      className="rounded-2xl bg-gradient-to-r from-accent via-accent/30 to-line p-px shadow-lg shadow-accent/10"
    >
      <div className="overflow-hidden rounded-[0.9375rem] bg-bg">
        <div className="flex items-center gap-3 bg-gradient-to-r from-accent/10 to-transparent px-4 py-3">
          <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent text-bg">
            <SparkleIcon />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2">
              <h2 id="ask-title" className="font-display text-base font-bold">
                Tìm kiếm thông minh
              </h2>
              <NewBadge />
            </div>
            <p className="text-sm text-muted max-sm:hidden">{hint ?? subtitle}</p>
          </div>
          {action && (
            <button
              type="button"
              disabled={action.loading || action.disabled}
              onClick={action.onClick}
              className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-accent px-4 text-sm font-semibold text-bg transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 aria-busy:cursor-wait pointer-fine:min-h-9"
              aria-busy={action.loading}
            >
              {action.loading && (
                <span
                  aria-hidden="true"
                  className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none"
                />
              )}
              {action.label}
            </button>
          )}
        </div>
        <div role="status">{children}</div>
      </div>
    </section>
  );
}
