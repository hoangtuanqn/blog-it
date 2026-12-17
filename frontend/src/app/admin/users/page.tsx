'use client';

import { API_ROUTES } from '@/config/constants';
import { useAdminData } from '@/hooks/useAdmin';
import { fmtDate } from '@/lib/format';
import type { AdminUser } from '@/lib/types';
import { DataState, PageTitle, table, td, th, tr } from '../_components/ui';

export default function UsersPage() {
  const query = useAdminData<{ items: AdminUser[] }>(API_ROUTES.admin.users);
  return (
    <>
      <PageTitle title="Người dùng" />
      <DataState query={query} empty="Chưa có người dùng nào.">
        {({ items }) => (
          <div className="overflow-x-auto">
            <table className={table}>
              <thead>
                <tr>
                  {['Tên', 'Email', 'Tham gia', 'Đăng nhập cuối', 'Bình luận'].map((head) => (
                    <th key={head} className={`${th} whitespace-nowrap`}>
                      {head}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {items.map((u) => (
                  <tr key={u.id} className={tr}>
                    <td className={`${td} font-semibold`}>{u.name}</td>
                    <td className={td}>{u.email}</td>
                    <td className={td}>{fmtDate(u.createdAt)}</td>
                    <td className={td}>{fmtDate(u.lastLoginAt)}</td>
                    <td className={td}>{u.comments}</td>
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
