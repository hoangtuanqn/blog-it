'use client';

import Link from 'next/link';
import { useState } from 'react';
import { saveContent } from '@/api-requests/admin';
import { API_ROUTES } from '@/config/constants';
import { AUTHOR, SITE_NAME } from '@/config/site';
import { useAdminAction, useAdminData } from '@/hooks/useAdmin';
import { fmtDateTime } from '@/lib/format';
import { slugify } from '@/lib/markdown';
import type { AdminPost, AdminStats, AiUsage, Paged } from '@/lib/types';
import { Box, button, DataState, input, PageTitle, Icon } from './_components/ui';

const WELCOME = [
  {
    title: 'Viết bài mới',
    text: 'Soạn bằng Markdown, xem trước đúng như người đọc thấy.',
    href: '/admin/posts/new',
    action: 'Viết bài mới',
  },
  {
    title: 'Quản lý trang',
    text: 'Chính sách bảo mật, điều khoản và các trang bạn tự thêm.',
    href: '/admin/pages',
    action: 'Mở danh sách trang',
  },
  {
    title: 'Kiếm doanh thu',
    text: 'Bật tắt banner và xem lượt bấm của từng sản phẩm.',
    href: '/admin/ads',
    action: 'Quản lý quảng cáo',
  },
];

const GLANCE = [
  { key: 'pages', label: 'trang', icon: 'admin-page', href: '/admin/pages' },
  { key: 'published', label: 'bài viết', icon: 'admin-post', href: '/admin/posts' },
  { key: 'drafts', label: 'bản nháp', icon: 'admin-post', href: '/admin/posts' },
  { key: 'comments', label: 'bình luận', icon: 'admin-comments', href: '/admin/comments' },
  { key: 'reports', label: 'bị báo cáo', icon: 'visibility', href: '/admin/comments' },
  { key: 'unread', label: 'lời nhắn mới', icon: 'visibility', href: '/admin/messages' },
  { key: 'users', label: 'người dùng', icon: 'admin-users', href: '/admin/users' },
] as const;

function QuickDraft() {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const save = useAdminAction(saveContent, 'Đã lưu nháp');

  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        const empty = { meta_description: '', lede: '', category: '', thumbnail: '', created_at: '', tags: [] };
        const draft = { ...empty, title, content_md: content, slug: slugify(title), author: AUTHOR.name };
        save.mutate(
          { ...draft, status: 'draft', kind: 'post' },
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

const PERIODS = [
  ['today', 'Hôm nay'],
  ['month', 'Tháng này'],
] as const;

function AiCost() {
  const usage = useAdminData<AiUsage>(API_ROUTES.admin.aiUsage);
  return (
    <DataState query={usage} empty="">
      {(data) => (
        <>
          <ul className="space-y-1">
            {PERIODS.map(([key, label]) => (
              <li key={key} className="flex flex-wrap justify-between gap-3">
                <span>{label}</span>
                <span>
                  {data[key].searches} lượt, ${data[key].searchUsd.toFixed(4)}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-muted">
            Trần mỗi ngày ${data.dailyBudgetUsd}. Lập chỉ mục tháng này ${data.month.indexUsd.toFixed(4)}.
          </p>
        </>
      )}
    </DataState>
  );
}

export default function DashboardPage() {
  const stats = useAdminData<AdminStats>(API_ROUTES.admin.stats);
  const posts = useAdminData<Paged<AdminPost>>(API_ROUTES.admin.posts, { status: 'published', perPage: 5 });

  return (
    <>
      <PageTitle title="Bảng tin" />
      <div className="welcome-panel">
        <h2>Chào mừng đến với {SITE_NAME}!</h2>
        <div className="welcome-panel-columns">
          {WELCOME.map(({ title, text, href, action }) => (
            <div key={href}>
              <h3>{title}</h3>
              <p className="mb-3">{text}</p>
              <Link href={href} className="button-link">
                {action}
              </Link>
            </div>
          ))}
        </div>
      </div>

      <div className="grid items-start gap-5 md:grid-cols-2">
        <div className="space-y-5">
          <Box title="Tin nhanh">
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
                  {items.map((post) => (
                    <li key={post.id} className="flex gap-3">
                      <span className="w-32 shrink-0 text-muted">{fmtDateTime(post.created_at)}</span>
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
        <div className="space-y-5">
          <Box title="Bản nháp nhanh">
            <QuickDraft />
          </Box>
          <Box title="Chi phí tìm kiếm AI">
            <AiCost />
          </Box>
        </div>
      </div>
    </>
  );
}
