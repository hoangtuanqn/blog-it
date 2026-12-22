'use client';

import { UserAvatar } from '@/components/ui/UserAvatar';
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
      <div hidden={!open} className="space-y-3 p-4">
        {children}
      </div>
    </section>
  );
}

export function Notice({ children, error, onClose }: { children: ReactNode; error?: boolean; onClose: () => void }) {
  return (
    <div className={`notice ${error ? 'notice-error' : ''}`} role="status">
      {children}
      <button type="button" className="dismiss" aria-label="Đóng thông báo" onClick={onClose}>
        ×
      </button>
    </div>
  );
}

export function Tabs<T extends string>({
  items,
  value,
  onChange,
}: {
  items: { value: T; label: string; count?: number }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <ul className="subsubsub">
      {items.map((item) => (
        <li key={item.value}>
          <button type="button" aria-pressed={value === item.value} onClick={() => onChange(item.value)}>
            {item.label}
            {item.count !== undefined && <span className="count">({item.count})</span>}
          </button>
        </li>
      ))}
    </ul>
  );
}

export function SearchBox({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="search-box" role="search">
      <input
        type="search"
        className={input}
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {/* lọc ngay khi gõ; nút giữ lại cho quen tay */}
      <button type="button" className={ghost}>
        {label}
      </button>
    </div>
  );
}

export function Pager({
  total,
  page,
  pages,
  setPage,
}: {
  total: number;
  page: number;
  pages: number;
  setPage: (page: number) => void;
}) {
  const step = (label: string, symbol: string, to: number) => (
    <button
      type="button"
      className={ghost}
      aria-label={label}
      disabled={to < 1 || to > pages}
      onClick={() => setPage(to)}
    >
      {symbol}
    </button>
  );
  return (
    <div className="tablenav-pages">
      <span>{total} mục</span>
      {pages > 1 && (
        <>
          {step('Trang trước', '‹', page - 1)}
          <span>
            {page} trên {pages}
          </span>
          {step('Trang sau', '›', page + 1)}
        </>
      )}
    </div>
  );
}

/** Phủ hiệu ứng tải khi `at` đổi; lần mở đầu đã có hiệu ứng của cả trang. */
export function ReloadArea({ at, children }: { at: string | number; children: ReactNode }) {
  const [first] = useState(at);
  const [changed, setChanged] = useState(false);
  if (!changed && at !== first) setChanged(true);
  return (
    <div className="relative min-w-0">
      {changed && <div key={at} className="wp-loading" aria-hidden="true" />}
      {children}
    </div>
  );
}

export function Avatar({ name, src, vip }: { name: string; src: string; vip?: number }) {
  return <UserAvatar name={name} src={src} vip={Boolean(vip)} className="avatar" shape="" />;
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

const TONES = {
  ok: 'bg-[#edfaef] text-[#00712b] ring-[#68de7c]',
  wait: 'bg-[#fcf9e8] text-[#8a5300] ring-[#f0c33c]',
  bad: 'bg-[#fcf0f1] text-[#b32d2e] ring-[#f86368]',
  off: 'bg-[#f0f0f1] text-[#50575e] ring-[#c3c4c7]',
  info: 'bg-[#f0f6fc] text-[#135e96] ring-[#72aee6]',
};

/** Nhãn trạng thái: luôn có chữ, màu chỉ giúp quét nhanh. */
export function StatusBadge({ tone, children }: { tone: keyof typeof TONES; children: React.ReactNode }) {
  return (
    <span
      className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold whitespace-nowrap ring-1 ${TONES[tone]}`}
    >
      {children}
    </span>
  );
}
