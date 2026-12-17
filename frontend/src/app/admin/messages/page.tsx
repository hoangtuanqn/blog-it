'use client';

import { adminDelete, markMessageRead } from '@/api-requests/admin';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { API_ROUTES } from '@/config/constants';
import { useAdminAction, useAdminData } from '@/hooks/useAdmin';
import { fmtDate } from '@/lib/format';
import type { ContactMessage } from '@/lib/types';
import { card, danger, DataState, link, PageTitle } from '../_components/ui';

export default function MessagesPage() {
  const query = useAdminData<{ items: ContactMessage[] }>(API_ROUTES.admin.messages);
  const read = useAdminAction(markMessageRead, 'Đã đánh dấu đã đọc');
  const remove = useAdminAction(adminDelete, 'Đã xóa lời nhắn');

  return (
    <>
      <PageTitle title="Lời nhắn" />
      <DataState query={query} empty="Chưa có lời nhắn nào từ form liên hệ.">
        {({ items }) => (
          <ul className={`${card} divide-y divide-line`}>
            {items.map((m) => (
              <li key={m.id} className="p-4 text-sm">
                <p>
                  <strong>{m.name}</strong>{' '}
                  <a href={`mailto:${m.email}`} className="text-accent hover:underline">
                    {m.email}
                  </a>
                  <span className="ml-2 text-xs text-muted">{fmtDate(m.createdAt)}</span>
                  {!m.readAt && <span className="ml-2 rounded-full bg-accent/10 px-2 text-xs text-accent">Mới</span>}
                </p>
                <p className="mt-2 whitespace-pre-wrap break-words">{m.message}</p>
                <p className="flex gap-4">
                  {!m.readAt && (
                    <button type="button" className={link} onClick={() => read.mutate(m.id)}>
                      Đánh dấu đã đọc
                    </button>
                  )}
                  <ConfirmButton
                    label="Xóa"
                    title="Xóa lời nhắn"
                    question="Lời nhắn sẽ bị xóa vĩnh viễn."
                    className={danger}
                    onConfirm={() => remove.mutate(API_ROUTES.admin.message(m.id))}
                  />
                </p>
              </li>
            ))}
          </ul>
        )}
      </DataState>
    </>
  );
}
