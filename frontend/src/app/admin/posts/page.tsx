'use client';

import Link from 'next/link';
import { useState } from 'react';
import { adminDelete } from '@/api-requests/admin';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { API_ROUTES } from '@/config/constants';
import { useAdminAction, useAdminData } from '@/hooks/useAdmin';
import { categoryLabel, fmtDate } from '@/lib/format';
import type { AdminPost } from '@/lib/types';
import { button, card, danger, DataState, input, link, PageTitle } from '../_components/ui';

export default function PostsPage() {
  const query = useAdminData<{ items: AdminPost[] }>(API_ROUTES.admin.posts);
  const remove = useAdminAction(adminDelete, 'Đã xóa bài');
  const [search, setSearch] = useState('');

  return (
    <>
      <PageTitle title="Bài viết">
        <Link href="/admin/posts/new" className={button}>
          Viết bài mới
        </Link>
      </PageTitle>
      <input
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Tìm theo tiêu đề"
        aria-label="Tìm theo tiêu đề"
        className={`${input} mb-4 max-w-sm`}
      />
      <DataState query={query} empty="Chưa có bài nào.">
        {({ items }) => (
          <ul className={`${card} divide-y divide-line`}>
            {items
              .filter((post) => post.title.toLowerCase().includes(search.toLowerCase()))
              .map((post) => (
                <li key={post.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3">
                  <div className="min-w-0 flex-1 basis-64">
                    <Link href={`/admin/posts/${post.id}`} className="font-semibold hover:text-accent">
                      {post.title}
                    </Link>
                    <p className="text-xs text-muted">
                      {categoryLabel(post.category || 'chưa phân loại')} · {fmtDate(post.created_at)}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${post.status === 'published' ? 'bg-accent/10 text-accent' : 'bg-line text-muted'}`}
                  >
                    {post.status === 'published' ? 'Đã đăng' : 'Nháp'}
                  </span>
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
                </li>
              ))}
          </ul>
        )}
      </DataState>
    </>
  );
}
