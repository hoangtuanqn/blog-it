'use client';

import Link from 'next/link';
import { useState } from 'react';
import { API_ROUTES } from '@/config/constants';
import { useAdminData } from '@/hooks/useAdmin';
import { categoryLabel } from '@/lib/format';
import type { AdminPost } from '@/lib/types';
import { DataState, link, PageTitle, SearchBox } from '../_components/ui';

export default function CategoriesPage() {
  const query = useAdminData<{ items: AdminPost[] }>(API_ROUTES.admin.posts);
  const [search, setSearch] = useState('');

  return (
    <>
      <PageTitle title="Chuyên mục" />
      <div className="mb-2 flex">
        <SearchBox label="Tìm chuyên mục" value={search} onChange={setSearch} />
      </div>
      <DataState query={query} empty="Chưa có chuyên mục nào.">
        {({ items }) => {
          const posts = items.filter((post) => post.status !== 'trash' && post.category);
          const names = [...new Set(posts.map((post) => post.category))]
            .filter((name) => categoryLabel(name).toLowerCase().includes(search.toLowerCase()))
            .sort();
          return (
            <table className="wp-list-table">
              <thead>
                <tr>
                  <th>Tên</th>
                  <th className="hidden sm:table-cell">Đường dẫn</th>
                  <th className="w-24">Số bài</th>
                </tr>
              </thead>
              <tbody>
                {names.map((name) => {
                  const list = `/admin/posts?category=${encodeURIComponent(name)}`;
                  return (
                    <tr key={name}>
                      <td>
                        <Link href={list} className="row-title">
                          {categoryLabel(name)}
                        </Link>
                        <div className="row-actions">
                          <Link href={list} className={link}>
                            Xem bài viết
                          </Link>
                          <Link href={`/category/${encodeURIComponent(name)}`} className={link}>
                            Xem trên blog
                          </Link>
                        </div>
                      </td>
                      <td className="hidden sm:table-cell">{name}</td>
                      <td>
                        <Link href={list}>{posts.filter((post) => post.category === name).length}</Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          );
        }}
      </DataState>
      <p className="mt-3 text-muted">Chuyên mục được tạo khi bạn chọn hoặc thêm trong lúc soạn bài.</p>
    </>
  );
}
