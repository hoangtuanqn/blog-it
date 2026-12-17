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
import { card, danger, DataState, ghost, link, PageTitle } from '../_components/ui';

export default function CommentsPage() {
  const query = useAdminData<{ items: AdminComment[] }>(API_ROUTES.admin.comments);
  const [onlyReported, setOnlyReported] = useState(false);
  const setStatus = useAdminAction(
    ({ id, status }: { id: number; status: 'visible' | 'hidden' }) => setCommentStatus(id, status),
    'Đã cập nhật bình luận',
  );
  const dismiss = useAdminAction(dismissReports, 'Đã bỏ qua báo cáo');
  const remove = useAdminAction(adminDelete, 'Đã xóa bình luận');

  return (
    <>
      <PageTitle title="Bình luận">
        <button
          type="button"
          className={ghost}
          aria-pressed={onlyReported}
          onClick={() => setOnlyReported(!onlyReported)}
        >
          {onlyReported ? 'Xem tất cả' : 'Chỉ bị báo cáo'}
        </button>
      </PageTitle>
      <DataState query={query} empty="Chưa có bình luận nào.">
        {({ items }) => {
          const shown = items.filter((c) => !onlyReported || c.reports > 0);
          if (!shown.length)
            return <p className={`${card} p-8 text-center text-muted`}>Không có bình luận bị báo cáo.</p>;
          return (
            <ul className={`${card} divide-y divide-line`}>
              {shown.map((c) => (
                <li key={c.id} className="p-4 text-sm">
                  <p className="text-xs text-muted">
                    <strong className="text-fg">{c.name}</strong> · {fmtDate(c.createdAt)} ·{' '}
                    <Link href={`/${c.slug}#binh-luan`} className="hover:text-accent">
                      {c.title}
                    </Link>
                    {c.reports > 0 && <span className="ml-2 text-red-600 dark:text-red-400">{c.reports} báo cáo</span>}
                    {c.status === 'hidden' && <span className="ml-2 rounded bg-line px-1.5 py-0.5">Đang ẩn</span>}
                  </p>
                  <div
                    className="cmt mt-2"
                    onClick={handleCopyClick}
                    dangerouslySetInnerHTML={{ __html: renderComment(c.body) }}
                  />
                  <p className="flex flex-wrap gap-4">
                    {c.status === 'hidden' ? (
                      <button
                        type="button"
                        className={link}
                        onClick={() => setStatus.mutate({ id: c.id, status: 'visible' })}
                      >
                        Hiện lại
                      </button>
                    ) : (
                      <ConfirmButton
                        label="Ẩn"
                        title="Ẩn bình luận"
                        question="Bình luận sẽ không còn hiện công khai, bạn có thể hiện lại sau."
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
                      label="Xóa hẳn"
                      title="Xóa hẳn bình luận"
                      question="Bình luận và các trả lời của nó sẽ bị xóa vĩnh viễn."
                      className={danger}
                      onConfirm={() => remove.mutate(API_ROUTES.comments.detail(c.id))}
                    />
                  </p>
                </li>
              ))}
            </ul>
          );
        }}
      </DataState>
    </>
  );
}
