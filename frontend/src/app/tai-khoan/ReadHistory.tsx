'use client';

import Link from 'next/link';
import { useHistory } from '@/hooks/useAccount';
import { formatDay } from './formatDay';

export function ReadHistory() {
  const { data: reads } = useHistory();

  return (
    <section aria-label="Bài đã đọc gần đây" className="mt-12">
      <h2 className="text-xl font-bold">Bài đã đọc gần đây</h2>
      {reads?.length === 0 && (
        <p className="mt-3 text-sm text-muted">Chưa có lịch sử. Bài bạn mở khi đã đăng nhập sẽ hiện ở đây.</p>
      )}
      <ul className="mt-2 divide-y divide-line">
        {reads?.map((r) => (
          <li key={r.slug} className="py-3 text-sm">
            <Link href={`/${r.slug}`} className="font-medium hover:text-accent">
              {r.title}
            </Link>
            <span className="ml-2 text-xs text-muted">
              {formatDay(r.lastReadAt)} · {r.readCount} lần đọc
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-muted">
        Lịch sử này dùng để gợi ý bài ở mục{' '}
        <Link href="/danh-cho-ban" className="text-accent hover:underline">
          Dành cho bạn
        </Link>
        .
      </p>
    </section>
  );
}
