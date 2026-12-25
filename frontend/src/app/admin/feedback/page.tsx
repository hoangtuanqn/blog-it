'use client';

import { useTabParam } from '@/hooks/useTabParam';
import { useState } from 'react';
import { adminDelete, updateFeedback } from '@/api-requests/admin';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { API_ROUTES, FEEDBACK_REASONS, FEEDBACK_STATUSES } from '@/config/constants';
import { useAdminAction, useAdminList } from '@/hooks/useAdmin';
import { fmtDateTime } from '@/lib/format';
import type { InterviewFeedback, Paged } from '@/lib/types';
import { button, danger, DataState, input, PageTitle, Pager, ReloadArea, SearchBox, Tabs } from '../_components/ui';

type List = Paged<InterviewFeedback> & { summary: { reports: number; reviews: number; rating: string | null } };

export default function FeedbackPage() {
  const [tab, setTab] = useTabParam(['report', 'review'] as const);
  const [status, setStatus] = useState('');
  const list = useAdminList<List>(API_ROUTES.admin.feedback, { tab, status });
  const { query, search, setSearch } = list;
  const update = useAdminAction(updateFeedback, 'Đã lưu');
  const remove = useAdminAction(adminDelete, 'Đã xóa');
  const summary = query.data?.summary;

  return (
    <>
      <PageTitle title="Phỏng vấn thử" />
      {summary?.rating && <p className="mb-2">Điểm đánh giá trung bình: {summary.rating}/5 sao</p>}
      <Tabs
        value={tab}
        onChange={setTab}
        items={[
          { value: 'report', label: 'Báo lỗi', count: summary && Number(summary.reports) },
          { value: 'review', label: 'Đánh giá', count: summary && Number(summary.reviews) },
        ]}
      />
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <select aria-label="Trạng thái" className={input} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Mọi trạng thái</option>
          {Object.entries(FEEDBACK_STATUSES).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <SearchBox label="Tìm phản hồi" value={search} onChange={setSearch} />
      </div>
      <ReloadArea at={list.page}>
        <DataState query={query} empty={list.q || status ? 'Không tìm thấy phản hồi nào.' : 'Chưa có phản hồi nào.'}>
          {({ items }) => (
            <table className="wp-list-table">
              <thead>
                <tr>
                  <th className="w-48">Người gửi</th>
                  <th>Nội dung</th>
                  <th className="w-64">Xử lý</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td className="break-all">
                      <strong>{item.name}</strong>
                      <br />
                      <a href={`mailto:${item.email}`}>{item.email}</a>
                      <br />
                      {fmtDateTime(item.createdAt)}
                    </td>
                    <td className="break-words">
                      <strong>
                        {item.rating
                          ? `${'★'.repeat(item.rating)}${'☆'.repeat(5 - item.rating)}`
                          : FEEDBACK_REASONS[item.reason as keyof typeof FEEDBACK_REASONS]}
                      </strong>
                      <p>
                        {item.label}
                        {item.score !== null && ` · AI chấm ${item.score}/10`}
                      </p>
                      {item.question && <p>Câu: {item.question}</p>}
                      <p className="whitespace-pre-wrap">{item.message}</p>
                    </td>
                    <td>
                      <form
                        key={`${item.status}-${item.adminNote}`}
                        className="space-y-1"
                        onSubmit={(event) => {
                          event.preventDefault();
                          const data = new FormData(event.currentTarget);
                          update.mutate({
                            id: item.id,
                            status: String(data.get('status')),
                            adminNote: String(data.get('adminNote')),
                          });
                        }}
                      >
                        <select
                          name="status"
                          aria-label="Trạng thái xử lý"
                          className={input}
                          defaultValue={item.status}
                        >
                          {Object.entries(FEEDBACK_STATUSES).map(([value, label]) => (
                            <option key={value} value={value}>
                              {label}
                            </option>
                          ))}
                        </select>
                        <textarea
                          name="adminNote"
                          aria-label="Ghi chú nội bộ"
                          placeholder="Ghi chú nội bộ"
                          maxLength={1000}
                          defaultValue={item.adminNote}
                          className={`${input} w-full`}
                        />
                        <div className="flex items-center justify-between">
                          <button type="submit" className={button} disabled={update.isPending}>
                            Lưu
                          </button>
                          <ConfirmButton
                            label="Xóa"
                            title="Xóa phản hồi"
                            question="Phản hồi này sẽ bị xóa vĩnh viễn."
                            className={danger}
                            onConfirm={() => remove.mutate(API_ROUTES.admin.feedbackItem(item.id))}
                          />
                        </div>
                      </form>
                    </td>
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
