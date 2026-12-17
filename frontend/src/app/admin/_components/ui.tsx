import type { ReactNode } from 'react';
import { LinesSkeleton } from '@/components/ui/Skeleton';

export const card = 'rounded-2xl border border-line bg-bg';
export const input = 'w-full rounded-lg border border-line bg-bg px-3 py-2 text-sm outline-none focus:border-accent';
export const button =
  'inline-flex min-h-11 items-center justify-center rounded-full bg-accent px-5 text-sm font-semibold text-onacc transition hover:opacity-90 disabled:opacity-60';
export const ghost =
  'inline-flex min-h-11 items-center rounded-full border border-line px-4 text-sm font-medium text-muted transition hover:border-accent hover:text-fg';
export const link = 'inline-flex min-h-11 items-center text-sm text-muted hover:text-accent';
export const danger = 'inline-flex min-h-11 items-center text-sm text-red-600 hover:underline dark:text-red-400';

export function PageTitle({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <h1 className="font-display text-2xl font-extrabold">{title}</h1>
      {children}
    </div>
  );
}

/** Đủ ba trạng thái đang tải, lỗi, rỗng cho mọi danh sách. */
export function DataState<T>({
  query,
  empty,
  children,
}: {
  query: { data?: T; isPending: boolean; error: Error | null };
  empty: string;
  children: (data: T) => ReactNode;
}) {
  if (query.isPending) return <LinesSkeleton n={5} />;
  if (query.error) return <p className="text-red-600 dark:text-red-400">{query.error.message}</p>;
  const data = query.data as T;
  const items = (data as { items?: unknown[] }).items;
  if (items && !items.length) return <p className={`${card} p-8 text-center text-muted`}>{empty}</p>;
  return <>{children(data)}</>;
}

export function FileButton({ label, busy, onFile }: { label: string; busy: boolean; onFile: (file: File) => void }) {
  return (
    <label className={`${ghost} cursor-pointer`}>
      {busy ? 'Đang tải…' : label}
      <input
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        className="sr-only"
        disabled={busy}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onFile(file);
          e.target.value = '';
        }}
      />
    </label>
  );
}
