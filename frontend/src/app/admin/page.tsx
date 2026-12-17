'use client';

import Link from 'next/link';
import { useState } from 'react';
import { savePost } from '@/api-requests/admin';
import { API_ROUTES } from '@/config/constants';
import { AUTHOR, SITE_NAME } from '@/config/site';
import { useAdminAction, useAdminData } from '@/hooks/useAdmin';
import { fmtDate } from '@/lib/format';
import { slugify } from '@/lib/markdown';
import type { AdminPost, AdminStats } from '@/lib/types';
import { Box, button, DataState, ghost, Icon, input, PageTitle } from './_components/ui';

const GLANCE = [
  { key: 'published', label: 'bài viết', icon: 'admin-post', href: '/admin/posts' },
  { key: 'drafts', label: 'bản nháp', icon: 'admin-page', href: '/admin/posts' },
  { key: 'comments', label: 'bình luận', icon: 'admin-comments', href: '/admin/comments' },
  { key: 'reports', label: 'bị báo cáo', icon: 'visibility', href: '/admin/comments' },
  { key: 'unread', label: 'lời nhắn mới', icon: 'email', href: '/admin/messages' },
  { key: 'users', label: 'người dùng', icon: 'admin-users', href: '/admin/users' },
] as const;

function QuickDraft() {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const save = useAdminAction(savePost, 'Đã lưu nháp');

  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        const empty = { meta_description: '', lede: '', category: '', thumbnail: '', created_at: '', tags: [] };
        const draft = { ...empty, title, content_md: content, slug: slugify(title), author: AUTHOR.name };
        save.mutate(
          { ...draft, status: 'draft' },
          {
            onSuccess: () => {
              setTitle('');
              setContent('');
            },
          },
        );
      }}
    >
      <input
        className={input}
        placeholder="Tiêu đề"
        aria-label="Tiêu đề"
        required
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <textarea
        className={input}
        rows={3}
        placeholder="Bạn đang nghĩ gì?"
        aria-label="Nội dung"
        value={content}
        onChange={(e) => setContent(e.target.value)}
      />
      <button className={button} disabled={save.isPending}>
        {save.isPending ? 'Đang lưu…' : 'Lưu bản nháp'}
      </button>
    </form>
  );
}

export default function DashboardPage() {
  const stats = useAdminData<AdminStats>(API_ROUTES.admin.stats);
  const posts = useAdminData<{ items: AdminPost[] }>(API_ROUTES.admin.posts);

  return (
    <>
      <PageTitle title="Bảng tin" />
      <div className="welcome-panel">
        <h2>Chào mừng đến với {SITE_NAME}!</h2>
        <p className="mt-2 text-[#c3c4c7]">Viết bài, quản lý quảng cáo và trả lời người đọc ở cùng một chỗ.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href="/admin/posts/new" className={button}>
            Viết bài mới
          </Link>
          <Link href="/" className={ghost}>
            Xem blog
          </Link>
        </div>
      </div>

      <div className="grid items-start gap-5 md:grid-cols-2">
        <div className="space-y-5">
          <Box title="Thoạt nhìn">
            <DataState query={stats} empty="">
              {(data) => (
                <ul className="grid grid-cols-2 gap-2">
                  {GLANCE.map(({ key, label, icon, href }) => (
                    <li key={key}>
                      <Link href={href} className="button-link gap-1.5">
                        <Icon name={icon} />
                        {data[key]} {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </DataState>
          </Box>

          <Box title="Hoạt động">
            <h3 className="font-semibold">Mới đăng</h3>
            <DataState query={posts} empty="Chưa có bài nào.">
              {({ items }) => (
                <ul className="space-y-1">
                  {items
                    .filter((post) => post.status === 'published')
                    .slice(0, 5)
                    .map((post) => (
                      <li key={post.id} className="flex gap-3">
                        <span className="w-20 shrink-0 text-muted">{fmtDate(post.created_at)}</span>
                        <Link href={`/admin/posts/${post.id}`} className="button-link">
                          {post.title}
                        </Link>
                      </li>
                    ))}
                </ul>
              )}
            </DataState>
            {!!stats.data?.top.length && (
              <>
                <h3 className="border-t border-line pt-3 font-semibold">Thành viên đọc nhiều</h3>
                <ul className="space-y-1">
                  {stats.data.top.map((post) => (
                    <li key={post.slug} className="flex justify-between gap-3">
                      <Link href={`/${post.slug}`} className="button-link">
                        {post.title}
                      </Link>
                      <span className="shrink-0 text-muted">{post.reads_count} lượt</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </Box>
        </div>
        <Box title="Bản nháp nhanh">
          <QuickDraft />
        </Box>
      </div>
    </>
  );
}
