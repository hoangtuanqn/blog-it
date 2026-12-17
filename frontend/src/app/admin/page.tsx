'use client';

import Link from 'next/link';
import { API_ROUTES } from '@/config/constants';
import { useAdminData } from '@/hooks/useAdmin';
import type { AdminStats } from '@/lib/types';
import { card, DataState, PageTitle } from './_components/ui';

const METRICS = [
  { key: 'published', label: 'Bài đã đăng', href: '/admin/posts' },
  { key: 'drafts', label: 'Bản nháp', href: '/admin/posts' },
  { key: 'unread', label: 'Lời nhắn chưa đọc', href: '/admin/messages' },
  { key: 'reports', label: 'Bình luận bị báo cáo', href: '/admin/comments' },
  { key: 'comments', label: 'Bình luận', href: '/admin/comments' },
  { key: 'users', label: 'Người dùng', href: '/admin/users' },
] as const;

export default function DashboardPage() {
  const query = useAdminData<AdminStats>(API_ROUTES.admin.stats);
  return (
    <>
      <PageTitle title="Tổng quan" />
      <DataState query={query} empty="">
        {(stats) => (
          <>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
              {METRICS.map(({ key, label, href }) => (
                <Link key={key} href={href} className={`${card} p-5 transition hover:border-accent`}>
                  <p className="text-sm text-muted">{label}</p>
                  <p className="mt-2 font-display text-3xl font-extrabold">{stats[key]}</p>
                </Link>
              ))}
            </div>
            <section className={`${card} mt-6 p-5`}>
              <h2 className="font-bold">Bài được thành viên đọc nhiều</h2>
              {stats.top.length ? (
                <ol className="mt-3 divide-y divide-line text-sm">
                  {stats.top.map((post) => (
                    <li key={post.slug} className="flex justify-between gap-4 py-2">
                      <Link href={`/${post.slug}`} className="hover:text-accent">
                        {post.title}
                      </Link>
                      <span className="text-muted">{post.reads_count} lượt</span>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="mt-3 text-sm text-muted">Chưa có lượt đọc nào từ người dùng đăng nhập.</p>
              )}
            </section>
          </>
        )}
      </DataState>
    </>
  );
}
