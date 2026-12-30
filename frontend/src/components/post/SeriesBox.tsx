import Link from 'next/link';
import type { PostSeries } from '@/lib/types';

export function SeriesBox({ series, currentSlug }: { series: PostSeries; currentSlug: string }) {
  const total = Math.max(series.planned_count, series.posts.length);
  const statusLabel =
    series.planned_count > series.posts.length
      ? `Đang cập nhật (${series.posts.length}/${series.planned_count} bài đã đăng)`
      : `${series.posts.length} bài trong series`;

  return (
    <aside
      aria-label={`Series ${series.title}`}
      className="mt-6 mb-6 lg:mt-0 rounded-xl border border-line bg-card p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p className="font-mono text-xs font-bold uppercase tracking-wider text-accent">
          Series · Bài {series.position}/{total}
        </p>
        <span className="text-xs text-muted">{statusLabel}</span>
      </div>

      <p className="mt-1.5 font-display text-lg font-bold leading-snug text-pretty">
        <Link href={`/series/${series.slug}`} className="hover:text-accent hover:underline">
          {series.title}
        </Link>
      </p>

      <ol className="mt-3 space-y-1 border-t border-line pt-3 text-sm">
        {series.posts.map((item) => {
          const isCurrent = item.slug === currentSlug;
          const partNum = String(item.position).padStart(2, '0');

          return (
            <li key={item.slug} className="min-w-0">
              {isCurrent ? (
                <div
                  aria-current="page"
                  className="flex min-h-10 items-center gap-2.5 rounded-lg px-2 py-1.5 font-semibold text-fg"
                >
                  <span className="shrink-0 font-mono text-xs font-bold text-accent">{partNum}</span>
                  <span className="min-w-0 text-pretty">{item.title}</span>
                </div>
              ) : (
                <Link
                  href={`/${item.slug}`}
                  className="flex min-h-10 items-center gap-2.5 rounded-lg px-2 py-1.5 text-muted transition hover:text-accent"
                >
                  <span className="shrink-0 font-mono text-xs font-semibold">{partNum}</span>
                  <span className="min-w-0 text-pretty">{item.title}</span>
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </aside>
  );
}
