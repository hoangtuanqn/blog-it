'use client';

import { API_ROUTES } from '@/config/constants';
import { useAdminData } from '@/hooks/useAdmin';
import { fmtDate } from '@/lib/format';
import type { AdminUser } from '@/lib/types';
import { card, DataState, PageTitle } from '../_components/ui';

export default function UsersPage() {
  const query = useAdminData<{ items: AdminUser[] }>(API_ROUTES.admin.users);
  return (
    <>
      <PageTitle title="Người dùng" />
      <DataState query={query} empty="Chưa có người dùng nào.">
        {({ items }) => (
          <div className={`${card} overflow-x-auto`}>
            <table className="w-full text-left text-sm">
              <thead className="text-muted">
                <tr>
                  {['Tên', 'Email', 'Tham gia', 'Đăng nhập cuối', 'Bình luận'].map((head) => (
                    <th key={head} className="whitespace-nowrap px-4 py-3 font-medium">
                      {head}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line border-t border-line">
                {items.map((u) => (
                  <tr key={u.id}>
                    <td className="px-4 py-3">{u.name}</td>
                    <td className="px-4 py-3">{u.email}</td>
                    <td className="px-4 py-3">{fmtDate(u.createdAt)}</td>
                    <td className="px-4 py-3">{fmtDate(u.lastLoginAt)}</td>
                    <td className="px-4 py-3">{u.comments}</td>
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
