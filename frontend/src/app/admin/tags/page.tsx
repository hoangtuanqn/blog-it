'use client';

import Link from 'next/link';
import { adminDelete } from '@/api-requests/admin';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { API_ROUTES } from '@/config/constants';
import { useAdminAction, useAdminData } from '@/hooks/useAdmin';
import type { NameCount } from '@/lib/types';
import { danger, DataState, link, PageTitle, rowActions, table, td, th, tr } from '../_components/ui';

export default function TagsPage() {
  const query = useAdminData<{ items: NameCount[] }>(API_ROUTES.admin.tags);
  const remove = useAdminAction(adminDelete, 'Đã xóa thẻ');

  return (
    <>
      <PageTitle title="Thẻ" />
      <p className="mb-4 text-sm text-muted">Thêm thẻ mới bằng cách gõ vào ô “Thẻ” khi sửa bài.</p>
      <DataState query={query} empty="Chưa có thẻ nào.">
        {({ items }) => (
          <table className={table}>
            <thead>
              <tr>
                <th className={th}>Tên</th>
                <th className={`${th} w-28`}>Số bài</th>
              </tr>
            </thead>
            <tbody>
              {items.map((tag) => (
                <tr key={tag.name} className={tr}>
                  <td className={td}>
                    <strong>{tag.name}</strong>
                    <div className={rowActions}>
                      <Link href={`/tag/${tag.name}`} className={link}>
                        Xem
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
                  <td className={td}>{tag.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </DataState>
    </>
  );
}
