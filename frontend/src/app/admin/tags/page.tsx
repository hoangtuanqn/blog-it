'use client';

import Link from 'next/link';
import { useState } from 'react';
import { addTag, adminDelete } from '@/api-requests/admin';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { API_ROUTES } from '@/config/constants';
import { useAdminAction, useAdminList } from '@/hooks/useAdmin';
import type { NameCount, Paged } from '@/lib/types';
import { button, danger, DataState, input, link, PageTitle, Pager, ReloadArea, SearchBox } from '../_components/ui';

export default function TagsPage() {
  const list = useAdminList<Paged<NameCount>>(API_ROUTES.admin.tags);
  const { query, search, setSearch } = list;
  const add = useAdminAction(addTag, 'Đã thêm thẻ');
  const remove = useAdminAction(adminDelete, 'Đã xóa thẻ');
  const [name, setName] = useState('');

  return (
    <>
      <PageTitle title="Thẻ" />
      <div className="mb-2 flex">
        <SearchBox label="Tìm kiếm thẻ" value={search} onChange={setSearch} />
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[18rem_minmax(0,1fr)]">
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            add.mutate(name, { onSuccess: () => setName('') });
          }}
        >
          <h2 className="text-sm font-semibold">Thêm thẻ mới</h2>
          <label className="block">
            Tên
            <input className={`${input} mt-1`} required value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <p className="text-muted">Khoảng trắng được đổi thành dấu gạch nối.</p>
          <button className={button} disabled={add.isPending}>
            Thêm thẻ mới
          </button>
        </form>

        <ReloadArea at={list.page}>
          <DataState query={query} empty={list.q ? 'Không tìm thấy thẻ nào.' : 'Chưa có thẻ nào.'}>
            {({ items }) => (
              <table className="wp-list-table">
                <thead>
                  <tr>
                    <th>Tên</th>
                    <th className="w-24">Số bài</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((tag) => (
                    <tr key={tag.name}>
                      <td>
                        <Link href={`/admin/posts?tags=${encodeURIComponent(tag.name)}`} className="row-title">
                          {tag.name}
                        </Link>
                        <div className="row-actions">
                          <Link href={`/admin/posts?tags=${encodeURIComponent(tag.name)}`} className={link}>
                            Xem bài viết
                          </Link>
                          <Link href={`/tag/${tag.name}`} className={link}>
                            Xem trên blog
                          </Link>
                          <ConfirmButton
                            label="Xóa"
                            title="Xóa thẻ"
                            question={`Thẻ “${tag.name}” sẽ được gỡ khỏi mọi bài và khỏi đăng ký nhận tin.`}
                            className={danger}
                            onConfirm={() => remove.mutate(API_ROUTES.admin.tag(tag.name))}
                          />
                        </div>
                      </td>
                      <td>
                        <Link href={`/admin/posts?tags=${encodeURIComponent(tag.name)}`}>{tag.count}</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </DataState>
          <div className="tablenav">
            <Pager {...list} />
          </div>
        </ReloadArea>
      </div>
    </>
  );
}
