'use client';

import { adminDelete, markMessageRead } from '@/api-requests/admin';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { API_ROUTES } from '@/config/constants';
import { useAdminAction, useAdminList } from '@/hooks/useAdmin';
import { fmtDateTime } from '@/lib/format';
import type { ContactMessage, Paged } from '@/lib/types';
import { StatusBadge, danger, DataState, link, PageTitle, Pager, ReloadArea, SearchBox } from '../_components/ui';

export default function MessagesPage() {
  const list = useAdminList<Paged<ContactMessage>>(API_ROUTES.admin.messages);
  const { query, search, setSearch } = list;
  const read = useAdminAction(markMessageRead, 'Đã đánh dấu đã đọc');
  const remove = useAdminAction(adminDelete, 'Đã xóa lời nhắn');

  return (
    <>
      <PageTitle title="Lời nhắn" />
      <div className="mb-2 flex justify-end">
        <SearchBox label="Tìm lời nhắn" value={search} onChange={setSearch} />
      </div>
      <ReloadArea at={list.page}>
        <DataState
          query={query}
          empty={list.q ? 'Không tìm thấy lời nhắn nào.' : 'Chưa có lời nhắn nào từ form liên hệ.'}
        >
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
                      {!m.readAt && (
                        <span className="mr-1">
                          <StatusBadge tone="info">Mới</StatusBadge>
                        </span>
                      )}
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
                    <td>{fmtDateTime(m.createdAt)}</td>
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
    </>
  );
}
