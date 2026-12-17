'use client';

import Link from 'next/link';
import { API_ROUTES } from '@/config/constants';
import { useAdminList } from '@/hooks/useAdmin';
import { categoryLabel } from '@/lib/format';
import type { NameCount, Paged } from '@/lib/types';
import { DataState, link, PageTitle, Pager, ReloadArea, SearchBox } from '../_components/ui';

export default function CategoriesPage() {
  const list = useAdminList<Paged<NameCount>>(API_ROUTES.admin.categories);
  const { query, search, setSearch } = list;

  return (
    <>
      <PageTitle title="Chuyên mục" />
      <div className="mb-2 flex">
        <SearchBox label="Tìm chuyên mục" value={search} onChange={setSearch} />
      </div>
      <ReloadArea at={list.page}>
        <DataState query={query} empty={list.q ? 'Không tìm thấy chuyên mục nào.' : 'Chưa có chuyên mục nào.'}>
          {({ items }) => (
            <table className="wp-list-table">
              <thead>
                <tr>
                  <th>Tên</th>
                  <th className="hidden sm:table-cell">Đường dẫn</th>
                  <th className="w-24">Số bài</th>
                </tr>
              </thead>
              <tbody>
                {items.map(({ name, count }) => {
                  const href = `/admin/posts?category=${encodeURIComponent(name)}`;
                  return (
                    <tr key={name}>
                      <td>
                        <Link href={href} className="row-title">
                          {categoryLabel(name)}
                        </Link>
                        <div className="row-actions">
                          <Link href={href} className={link}>
                            Xem bài viết
                          </Link>
                          <Link href={`/category/${encodeURIComponent(name)}`} className={link}>
                            Xem trên blog
                          </Link>
                        </div>
                      </td>
                      <td className="hidden sm:table-cell">{name}</td>
                      <td>
                        <Link href={href}>{count}</Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </DataState>
        <div className="tablenav">
          <Pager {...list} />
        </div>
      </ReloadArea>
      <p className="mt-3 text-muted">Chuyên mục được tạo khi bạn chọn hoặc thêm trong lúc soạn bài.</p>
    </>
  );
}
