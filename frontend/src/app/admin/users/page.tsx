'use client';

import { API_ROUTES } from '@/config/constants';
import { useAdminData } from '@/hooks/useAdmin';
import { fmtDate } from '@/lib/format';
import type { AdminUser } from '@/lib/types';
import { Avatar, DataState, PageTitle } from '../_components/ui';

export default function UsersPage() {
  const query = useAdminData<{ items: AdminUser[] }>(API_ROUTES.admin.users);
  return (
    <>
      <PageTitle title="Người dùng" />
      <DataState query={query} empty="Chưa có người dùng nào.">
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
                      <Avatar name={u.name} src={u.picture} />
                      <strong>{u.name}</strong>
                    </td>
                    <td>
                      <a href={`mailto:${u.email}`}>{u.email}</a>
                    </td>
                    <td>{fmtDate(u.createdAt)}</td>
                    <td>{fmtDate(u.lastLoginAt)}</td>
                    <td>{u.comments}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </DataState>
    </>
  );
}
