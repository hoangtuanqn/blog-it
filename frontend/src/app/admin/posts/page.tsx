'use client';

import Link from 'next/link';
import { useState } from 'react';
import { adminDelete, bulkPosts } from '@/api-requests/admin';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { API_ROUTES } from '@/config/constants';
import { useAdminAction, useAdminData } from '@/hooks/useAdmin';
import { categoryLabel, fmtDate } from '@/lib/format';
import type { AdminPost, PostStatus } from '@/lib/types';
import { danger, DataState, ghost, Icon, input, link, PageTitle, Tabs } from '../_components/ui';

type Tab = PostStatus | 'all';
type SortKey = 'title' | 'created_at';

const TABS: { value: Tab; label: string }[] = [
  { value: 'all', label: 'Tất cả' },
  { value: 'published', label: 'Đã xuất bản' },
  { value: 'draft', label: 'Bản nháp' },
];

export default function PostsPage() {
  const query = useAdminData<{ items: AdminPost[] }>(API_ROUTES.admin.posts);
  const remove = useAdminAction(adminDelete, 'Đã xóa bài');
  const bulk = useAdminAction(bulkPosts, 'Đã áp dụng cho các bài đã chọn');
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<Tab>('all');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState<{ key: SortKey; asc: boolean }>({ key: 'created_at', asc: false });
  const [selected, setSelected] = useState<string[]>([]);
  const [action, setAction] = useState('');

  const all = query.data?.items ?? [];
  const categories = [...new Set(all.map((post) => post.category).filter(Boolean))];
  const shown = all
    .filter(
      (post) =>
        (tab === 'all' || post.status === tab) &&
        (!category || post.category === category) &&
        post.title.toLowerCase().includes(search.toLowerCase()),
    )
    .sort((a, b) => a[sort.key].localeCompare(b[sort.key], 'vi') * (sort.asc ? 1 : -1));
  // chỉ thao tác trên bài đang nhìn thấy: bài bị bộ lọc giấu đi không được xóa lây
  const chosen = shown.filter((post) => selected.includes(post.id)).map((post) => post.id);

  const apply = (value: 'draft' | 'delete') =>
    bulk.mutate({ ids: chosen, action: value }, { onSuccess: () => setSelected([]) });

  const sortHead = (key: SortKey, label: string) => (
    <button type="button" onClick={() => setSort({ key, asc: sort.key === key ? !sort.asc : key === 'title' })}>
      {label}
      {sort.key === key && <Icon name={sort.asc ? 'arrow-up' : 'arrow-down'} />}
    </button>
  );

  const header = (
    <tr>
      <th className="check-column">
        <input
          type="checkbox"
          aria-label="Chọn tất cả"
          checked={!!shown.length && chosen.length === shown.length}
          onChange={(e) => setSelected(e.target.checked ? shown.map((post) => post.id) : [])}
        />
      </th>
      <th>{sortHead('title', 'Tiêu đề')}</th>
      <th className="hidden md:table-cell">Chuyên mục</th>
      <th className="hidden xl:table-cell">Thẻ</th>
      <th className="w-32">{sortHead('created_at', 'Ngày')}</th>
    </tr>
  );

  return (
    <>
      <PageTitle title="Bài viết">
        <Link href="/admin/posts/new" className={`${ghost} page-title-action`}>
          Viết bài mới
        </Link>
      </PageTitle>

      <Tabs
        value={tab}
        onChange={setTab}
        items={TABS.map((item) => ({
          ...item,
          count: all.filter((post) => item.value === 'all' || post.status === item.value).length,
        }))}
      />

      <div className="tablenav">
        <select aria-label="Hành động" value={action} onChange={(e) => setAction(e.target.value)} className={input}>
          <option value="">Hành động</option>
          <option value="draft">Chuyển về nháp</option>
          <option value="delete">Xóa vĩnh viễn</option>
        </select>
        {action && chosen.length ? (
          <ConfirmButton
            label="Áp dụng"
            title={action === 'delete' ? 'Xóa nhiều bài' : 'Chuyển bài về nháp'}
            question={
              action === 'delete'
                ? `${chosen.length} bài cùng bình luận, lượt lưu và lịch sử đọc sẽ bị xóa vĩnh viễn.`
                : `Người đọc sẽ không mở được ${chosen.length} bài này cho tới khi bạn xuất bản lại.`
            }
            confirmLabel={action === 'delete' ? 'Xóa' : 'Chuyển về nháp'}
            className={ghost}
            onConfirm={() => apply(action === 'delete' ? 'delete' : 'draft')}
          />
        ) : (
          <button type="button" className={ghost} disabled>
            Áp dụng
          </button>
        )}
        <select
          aria-label="Lọc theo chuyên mục"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className={input}
        >
          <option value="">Tất cả chuyên mục</option>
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
          className={`${input} ml-auto`}
        />
        <span className="text-muted">{shown.length} mục</span>
      </div>

      <DataState query={query} empty="Chưa có bài nào.">
        {() => (
          <table className="wp-list-table">
            <thead>{header}</thead>
            <tbody>
              {shown.map((post) => (
                <tr key={post.id}>
                  <td className="check-column">
                    <input
                      type="checkbox"
                      aria-label={`Chọn ${post.title}`}
                      checked={selected.includes(post.id)}
                      onChange={(e) =>
                        setSelected(e.target.checked ? [...selected, post.id] : selected.filter((id) => id !== post.id))
                      }
                    />
                  </td>
                  <td>
                    <Link href={`/admin/posts/${post.id}`} className="row-title">
                      {post.title}
                    </Link>
                    {post.status !== 'published' && <strong> — Bản nháp</strong>}
                    <div className="row-actions">
                      <Link href={`/admin/posts/${post.id}`} className={link}>
                        Chỉnh sửa
                      </Link>
                      <ConfirmButton
                        label="Xóa"
                        title="Xóa bài viết"
                        question={`“${post.title}” cùng bình luận, lượt lưu và lịch sử đọc của bài sẽ bị xóa vĩnh viễn.`}
                        onConfirm={() => remove.mutate(API_ROUTES.admin.post(post.id))}
                        className={danger}
                      />
                      {post.status === 'published' && (
                        <Link href={`/${post.slug}`} className={link}>
                          Xem
                        </Link>
                      )}
                    </div>
                  </td>
                  <td className="hidden md:table-cell">{post.category ? categoryLabel(post.category) : '—'}</td>
                  <td className="hidden xl:table-cell">{post.tags.join(', ') || '—'}</td>
                  <td>
                    {post.status === 'published' ? 'Đã xuất bản' : 'Tạo lúc'}
                    <br />
                    {fmtDate(post.created_at)}
                  </td>
                </tr>
              ))}
              {!shown.length && (
                <tr>
                  <td colSpan={5}>Không tìm thấy bài viết nào.</td>
                </tr>
              )}
            </tbody>
            <tfoot>{header}</tfoot>
          </table>
        )}
      </DataState>
    </>
  );
}
