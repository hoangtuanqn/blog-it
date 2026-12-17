'use client';

import Link from 'next/link';
import { useState } from 'react';
import { adminDelete } from '@/api-requests/admin';
import { dismissReports, setCommentStatus } from '@/api-requests/comments';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { API_ROUTES } from '@/config/constants';
import { useAdminAction, useAdminData } from '@/hooks/useAdmin';
import { handleCopyClick, renderComment } from '@/lib/commentMarkdown';
import { fmtDate } from '@/lib/format';
import type { AdminComment } from '@/lib/types';
import { Avatar, danger, DataState, link, PageTitle, Tabs } from '../_components/ui';

type Tab = 'all' | 'hidden' | 'reported';

const inTab = (comment: AdminComment, tab: Tab) =>
  tab === 'all' || (tab === 'hidden' ? comment.status === 'hidden' : comment.reports > 0);

export default function CommentsPage() {
  const query = useAdminData<{ items: AdminComment[] }>(API_ROUTES.admin.comments);
  const [tab, setTab] = useState<Tab>('all');
  const setStatus = useAdminAction(
    ({ id, status }: { id: number; status: 'visible' | 'hidden' }) => setCommentStatus(id, status),
    'Đã cập nhật bình luận',
  );
  const dismiss = useAdminAction(dismissReports, 'Đã bỏ qua báo cáo');
  const remove = useAdminAction(adminDelete, 'Đã xóa bình luận');
  const all = query.data?.items ?? [];

  return (
    <>
      <PageTitle title="Bình luận" />
      <Tabs
        value={tab}
        onChange={setTab}
        items={(
          [
            ['all', 'Tất cả'],
            ['hidden', 'Đang ẩn'],
            ['reported', 'Bị báo cáo'],
          ] as const
        ).map(([value, label]) => ({ value, label, count: all.filter((c) => inTab(c, value)).length }))}
      />
      <DataState query={query} empty="Chưa có bình luận nào.">
        {({ items }) => {
          const shown = items.filter((c) => inTab(c, tab));
          return (
            <table className="wp-list-table">
              <thead>
                <tr>
                  <th className="hidden w-48 md:table-cell">Tác giả</th>
                  <th>Bình luận</th>
                  <th className="hidden w-56 lg:table-cell">Trả lời cho</th>
                  <th className="w-28">Ngày</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((c) => (
                  <tr key={c.id}>
                    <td className="hidden md:table-cell">
                      <Avatar name={c.name} src={c.picture} />
                      <strong>{c.name}</strong>
                    </td>
                    <td>
                      <strong className="md:hidden">{c.name}</strong>
                      {c.status === 'hidden' && <strong> — Đang ẩn</strong>}
                      {c.reports > 0 && <strong className="ml-1 text-[#b32d2e]">{c.reports} báo cáo</strong>}
                      <div
                        className="cmt"
                        onClick={handleCopyClick}
                        dangerouslySetInnerHTML={{ __html: renderComment(c.body) }}
                      />
                      <div className="row-actions">
                        {c.status === 'hidden' ? (
                          <button
                            type="button"
                            className={link}
                            onClick={() => setStatus.mutate({ id: c.id, status: 'visible' })}
                          >
                            Duyệt
                          </button>
                        ) : (
                          <ConfirmButton
                            label="Bỏ duyệt"
                            title="Ẩn bình luận"
                            question="Bình luận sẽ không còn hiện công khai, bạn có thể duyệt lại sau."
                            confirmLabel="Ẩn"
                            danger={false}
                            className={link}
                            onConfirm={() => setStatus.mutate({ id: c.id, status: 'hidden' })}
                          />
                        )}
                        {c.reports > 0 && (
                          <button type="button" className={link} onClick={() => dismiss.mutate(c.id)}>
                            Bỏ qua báo cáo
                          </button>
                        )}
                        <ConfirmButton
                          label="Xóa vĩnh viễn"
                          title="Xóa hẳn bình luận"
                          question="Bình luận và các trả lời của nó sẽ bị xóa vĩnh viễn."
                          className={danger}
                          onConfirm={() => remove.mutate(API_ROUTES.comments.detail(c.id))}
                        />
                      </div>
                    </td>
                    <td className="hidden lg:table-cell">
                      <Link href={`/${c.slug}#binh-luan`} className={link}>
                        {c.title}
                      </Link>
                    </td>
                    <td>{fmtDate(c.createdAt)}</td>
                  </tr>
                ))}
                {!shown.length && (
                  <tr>
                    <td colSpan={4}>Không có bình luận nào trong mục này.</td>
                  </tr>
                )}
              </tbody>
            </table>
          );
        }}
      </DataState>
    </>
  );
}
