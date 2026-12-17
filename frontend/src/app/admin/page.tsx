'use client';

import Link from 'next/link';
import { API_ROUTES } from '@/config/constants';
import { useAdminData } from '@/hooks/useAdmin';
import type { AdminStats } from '@/lib/types';
import { Box, button, DataState, ghost, link, PageTitle } from './_components/ui';

const METRICS = [
  { key: 'published', label: 'bài đã đăng', href: '/admin/posts' },
  { key: 'drafts', label: 'bản nháp', href: '/admin/posts' },
  { key: 'comments', label: 'bình luận', href: '/admin/comments' },
  { key: 'reports', label: 'bình luận bị báo cáo', href: '/admin/comments' },
  { key: 'unread', label: 'lời nhắn chưa đọc', href: '/admin/messages' },
  { key: 'users', label: 'người dùng', href: '/admin/users' },
] as const;

export default function DashboardPage() {
  const query = useAdminData<AdminStats>(API_ROUTES.admin.stats);
  return (
    <>
      <PageTitle title="Bảng tin" />
      <DataState query={query} empty="">
        {(stats) => (
          <div className="grid items-start gap-4 md:grid-cols-2">
            <Box title="Tổng quan nhanh">
              <ul className="grid grid-cols-2 gap-x-3">
                {METRICS.map(({ key, label, href }) => (
                  <li key={key}>
                    <Link href={href} className={link}>
                      <strong className="mr-1">{stats[key]}</strong> {label}
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-2 border-t border-line pt-3">
                <Link href="/admin/posts/new" className={button}>
                  Viết bài mới
                </Link>
                <Link href="/admin/ads" className={ghost}>
                  Quản lý quảng cáo
                </Link>
              </div>
            </Box>
            <Box title="Bài được thành viên đọc nhiều">
              {stats.top.length ? (
                <ol className="divide-y divide-line">
                  {stats.top.map((post) => (
                    <li key={post.slug} className="flex justify-between gap-4 py-2">
                      <Link href={`/${post.slug}`} className="text-accent hover:underline">
                        {post.title}
                      </Link>
                      <span className="shrink-0 text-muted">{post.reads_count} lượt</span>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="text-muted">Chưa có lượt đọc nào từ người dùng đăng nhập.</p>
              )}
            </Box>
          </div>
        )}
      </DataState>
    </>
  );
}
