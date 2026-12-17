'use client';

import { adminDelete, markMessageRead } from '@/api-requests/admin';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { API_ROUTES } from '@/config/constants';
import { useAdminAction, useAdminData } from '@/hooks/useAdmin';
import { fmtDate } from '@/lib/format';
import type { ContactMessage } from '@/lib/types';
import { danger, DataState, link, PageTitle } from '../_components/ui';

export default function MessagesPage() {
  const query = useAdminData<{ items: ContactMessage[] }>(API_ROUTES.admin.messages);
  const read = useAdminAction(markMessageRead, 'Đã đánh dấu đã đọc');
  const remove = useAdminAction(adminDelete, 'Đã xóa lời nhắn');

  return (
    <>
      <PageTitle title="Lời nhắn" />
      <DataState query={query} empty="Chưa có lời nhắn nào từ form liên hệ.">
        {({ items }) => (
          <table className="wp-list-table">
            <thead>
              <tr>
                <th className="w-56">Người gửi</th>
                <th>Lời nhắn</th>
                <th className="w-28">Ngày</th>
              </tr>
            </thead>
            <tbody>
              {items.map((m) => (
                <tr key={m.id}>
                  <td className="break-all">
                    <strong>{m.name}</strong>
                    <br />
                    <a href={`mailto:${m.email}`}>{m.email}</a>
                  </td>
                  <td>
                    {!m.readAt && <strong className="text-accent">Mới — </strong>}
                    <span className="whitespace-pre-wrap break-words">{m.message}</span>
                    <div className="row-actions">
                      <a href={`mailto:${m.email}`} className={link}>
                        Trả lời
                      </a>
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
                    </div>
                  </td>
                  <td>{fmtDate(m.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </DataState>
    </>
  );
}
