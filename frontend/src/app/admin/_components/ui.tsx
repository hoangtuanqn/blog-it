import type { ReactNode } from 'react';
import { LinesSkeleton } from '@/components/ui/Skeleton';

export const card = 'rounded-sm border border-line bg-bg shadow-sm';
export const input =
  'w-full rounded border border-line bg-bg px-2.5 py-1.5 text-sm outline-none focus:border-accent focus:ring-1 focus:ring-accent';
export const button =
  'inline-flex min-h-11 items-center justify-center rounded border border-accent bg-accent px-3 text-[13px] font-medium text-onacc transition hover:brightness-90 disabled:opacity-60 lg:min-h-8';
export const ghost =
  'inline-flex min-h-11 items-center justify-center rounded border border-accent bg-bg px-3 text-[13px] text-accent transition hover:bg-accent/10 disabled:opacity-60 lg:min-h-8';
export const link = 'inline-flex min-h-11 items-center text-[13px] text-accent hover:underline lg:min-h-6';
export const danger =
  'inline-flex min-h-11 items-center text-[13px] text-red-700 hover:underline lg:min-h-6 dark:text-red-400';

export const table = `${card} w-full border-collapse text-left text-[13px]`;
export const th = 'border-b border-line px-3 py-2 font-medium';
export const td = 'px-3 py-2.5 align-top';
export const tr = 'group border-b border-line last:border-0 even:bg-card/50';
/** Thao tác theo dòng kiểu WordPress: hiện khi rê chuột hoặc focus, luôn hiện trên màn hình cảm ứng. */
export const rowActions =
  'flex flex-wrap items-center gap-x-3 lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100';

export function PageTitle({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-3">
      <h1 className="text-[23px] font-normal">{title}</h1>
      {children}
    </div>
  );
}

export function Box({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={card}>
      <h2 className="border-b border-line px-3 py-2 text-sm font-semibold">{title}</h2>
      <div className="space-y-3 p-3">{children}</div>
    </section>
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
