'use client';

import Link from 'next/link';
import { useState } from 'react';
import { adminDelete } from '@/api-requests/admin';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { API_ROUTES } from '@/config/constants';
import { useAdminAction, useAdminData } from '@/hooks/useAdmin';
import { categoryLabel, fmtDate } from '@/lib/format';
import type { AdminPost, PostStatus } from '@/lib/types';
import { danger, DataState, ghost, input, link, PageTitle, rowActions, table, td, th, tr } from '../_components/ui';

const TABS: { value: PostStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'Tất cả' },
  { value: 'published', label: 'Đã đăng' },
  { value: 'draft', label: 'Bản nháp' },
];

export default function PostsPage() {
  const query = useAdminData<{ items: AdminPost[] }>(API_ROUTES.admin.posts);
  const remove = useAdminAction(adminDelete, 'Đã xóa bài');
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<PostStatus | 'all'>('all');
  const [category, setCategory] = useState('');
  const all = query.data?.items ?? [];
  const categories = [...new Set(all.map((post) => post.category).filter(Boolean))];

  return (
    <>
      <PageTitle title="Bài viết">
        <Link href="/admin/posts/new" className={ghost}>
          Viết bài mới
        </Link>
      </PageTitle>

      <div className="mb-2 flex flex-wrap items-center gap-x-4 gap-y-2">
        <div className="flex gap-3">
          {TABS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={tab === value}
              onClick={() => setTab(value)}
              className={tab === value ? `${link} font-semibold !text-fg` : link}
            >
              {label}
              <span className="ml-1 font-normal text-muted">
                ({all.filter((post) => value === 'all' || post.status === value).length})
              </span>
            </button>
          ))}
        </div>
        <select
          aria-label="Lọc theo chuyên mục"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className={`${input} !w-auto`}
        >
          <option value="">Mọi chuyên mục</option>
          {categories.map((name) => (
            <option key={name} value={name}>
              {categoryLabel(name)}
            </option>
          ))}
        </select>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Tìm bài viết"
          aria-label="Tìm bài viết"
          className={`${input} ml-auto !w-60`}
        />
      </div>

      <DataState query={query} empty="Chưa có bài nào.">
        {({ items }) => {
          const shown = items.filter(
            (post) =>
              (tab === 'all' || post.status === tab) &&
              (!category || post.category === category) &&
              post.title.toLowerCase().includes(search.toLowerCase()),
          );
          return (
            <table className={table}>
              <thead>
                <tr>
                  <th className={th}>Tiêu đề</th>
                  <th className={`${th} hidden md:table-cell`}>Chuyên mục</th>
                  <th className={`${th} hidden xl:table-cell`}>Thẻ</th>
                  <th className={`${th} w-32`}>Ngày</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((post) => (
                  <tr key={post.id} className={tr}>
                    <td className={td}>
                      <Link href={`/admin/posts/${post.id}`} className="text-sm font-semibold text-accent">
                        {post.title}
                      </Link>
                      {post.status !== 'published' && <span className="font-semibold"> — Bản nháp</span>}
                      <div className={rowActions}>
                        <Link href={`/admin/posts/${post.id}`} className={link}>
                          Chỉnh sửa
                        </Link>
                        {post.status === 'published' && (
                          <Link href={`/${post.slug}`} className={link}>
                            Xem
                          </Link>
                        )}
                        <ConfirmButton
                          label="Xóa"
                          title="Xóa bài viết"
                          question={`“${post.title}” cùng bình luận, lượt lưu và lịch sử đọc của bài sẽ bị xóa vĩnh viễn.`}
                          onConfirm={() => remove.mutate(API_ROUTES.admin.post(post.id))}
                          className={danger}
                        />
                      </div>
                    </td>
                    <td className={`${td} hidden md:table-cell`}>
                      {post.category ? categoryLabel(post.category) : '—'}
                    </td>
                    <td className={`${td} hidden text-muted xl:table-cell`}>{post.tags.join(', ') || '—'}</td>
                    <td className={td}>
                      {post.status === 'published' ? 'Đã đăng' : 'Tạo lúc'}
                      <br />
                      {fmtDate(post.created_at)}
                    </td>
                  </tr>
                ))}
                {!shown.length && (
                  <tr>
                    <td colSpan={4} className={`${td} text-center text-muted`}>
                      Không có bài nào khớp bộ lọc.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          );
        }}
      </DataState>
    </>
  );
}
