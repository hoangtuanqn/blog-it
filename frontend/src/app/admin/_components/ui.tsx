'use client';

import { useState, type ReactNode } from 'react';
import { LinesSkeleton } from '@/components/ui/Skeleton';

// tên class theo wp-admin, định nghĩa ở ../admin.css
export const card = 'postbox';
export const input = 'wp-input';
export const button = 'button button-primary';
export const ghost = 'button';
export const link = 'button-link';
export const danger = 'button-link delete';

export function Icon({ name }: { name: string }) {
  return <span aria-hidden="true" className={`dashicons dashicons-${name}`} />;
}

export function PageTitle({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="wp-heading">
      <h1>{title}</h1>
      {children}
    </div>
  );
}

export function Box({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <section className={card}>
      <h2>
        <button type="button" className="postbox-header" aria-expanded={open} onClick={() => setOpen(!open)}>
          {title}
          <Icon name={open ? 'arrow-up' : 'arrow-down'} />
        </button>
      </h2>
      {/* ẩn chứ không tháo ra: ô đang nhập dở trong hộp không bị mất */}
      <div hidden={!open} className="space-y-3 p-3">
        {children}
      </div>
    </section>
  );
}

export function Tabs<T extends string>({
  items,
  value,
  onChange,
}: {
  items: { value: T; label: string; count: number }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <ul className="subsubsub">
      {items.map((item) => (
        <li key={item.value}>
          <button type="button" aria-pressed={value === item.value} onClick={() => onChange(item.value)}>
            {item.label}
            <span className="count">({item.count})</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

export function Avatar({ name, src }: { name: string; src: string }) {
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" className="avatar" referrerPolicy="no-referrer" />
  ) : (
    <span aria-hidden="true" className="avatar grid place-items-center font-semibold uppercase">
      {name.charAt(0)}
    </span>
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
  if (query.error) return <p className="notice notice-error">{query.error.message}</p>;
  const data = query.data as T;
  const items = (data as { items?: unknown[] }).items;
  if (items && !items.length) return <p className={`${card} p-6 text-center`}>{empty}</p>;
  return <>{children(data)}</>;
}

export function FileButton({ label, busy, onFile }: { label: string; busy: boolean; onFile: (file: File) => void }) {
  return (
    <label className={`${ghost} cursor-pointer`}>
      <Icon name="admin-media" />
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
