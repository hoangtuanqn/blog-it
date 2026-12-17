'use client';

import { adminDelete } from '@/api-requests/admin';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { API_ROUTES } from '@/config/constants';
import { useAdminAction, useAdminData } from '@/hooks/useAdmin';
import type { NameCount } from '@/lib/types';
import { card, danger, DataState, PageTitle } from '../_components/ui';

export default function TagsPage() {
  const query = useAdminData<{ items: NameCount[] }>(API_ROUTES.admin.tags);
  const remove = useAdminAction(adminDelete, 'Đã xóa thẻ');

  return (
    <>
      <PageTitle title="Thẻ" />
      <p className="mb-4 text-sm text-muted">Thêm thẻ mới bằng cách gõ vào ô “Thẻ” khi sửa bài.</p>
      <DataState query={query} empty="Chưa có thẻ nào.">
        {({ items }) => (
          <ul className={`${card} divide-y divide-line`}>
            {items.map((tag) => (
              <li key={tag.name} className="flex items-center gap-4 px-4 text-sm">
                <span className="font-medium">{tag.name}</span>
                <span className="ml-auto text-muted">{tag.count} bài</span>
                <ConfirmButton
                  label="Xóa"
                  title="Xóa thẻ"
                  question={`Thẻ “${tag.name}” sẽ được gỡ khỏi mọi bài và khỏi đăng ký nhận tin.`}
                  className={danger}
                  onConfirm={() => remove.mutate(API_ROUTES.admin.tag(tag.name))}
                />
              </li>
            ))}
          </ul>
        )}
      </DataState>
    </>
  );
}
