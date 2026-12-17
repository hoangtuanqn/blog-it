'use client';

import { API_ROUTES } from '@/config/constants';
import { useAdminList } from '@/hooks/useAdmin';
import { fmtDateTime } from '@/lib/format';
import type { AdminUser, Paged } from '@/lib/types';
import { Avatar, DataState, PageTitle, Pager, ReloadArea, SearchBox } from '../_components/ui';

export default function UsersPage() {
  const list = useAdminList<Paged<AdminUser>>(API_ROUTES.admin.users);
  const { query, search, setSearch } = list;
  return (
    <>
      <PageTitle title="Người dùng" />
      <div className="mb-2 flex justify-end">
        <SearchBox label="Tìm người dùng" value={search} onChange={setSearch} />
      </div>
      <ReloadArea at={list.page}>
        <DataState query={query} empty={list.q ? 'Không tìm thấy người dùng nào.' : 'Chưa có người dùng nào.'}>
          {({ items }) => (
            <div className="overflow-x-auto">
              <table className="wp-list-table">
                <thead>
                  <tr>
                    {['Tên', 'Email', 'Tham gia', 'Đăng nhập cuối', 'Bình luận'].map((head) => (
                      <th key={head} className="whitespace-nowrap">
                        {head}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {items.map((u) => (
                    <tr key={u.id}>
                      <td>
                        <Avatar name={u.name} src={u.picture} vip={u.vip} />
                        <strong>{u.name}</strong>
                      </td>
                      <td>
                        <a href={`mailto:${u.email}`}>{u.email}</a>
                      </td>
                      <td>{fmtDateTime(u.createdAt)}</td>
                      <td>{fmtDateTime(u.lastLoginAt)}</td>
                      <td>{u.comments}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </DataState>
        <div className="tablenav">
          <Pager {...list} />
        </div>
      </ReloadArea>
    </>
  );
}
