'use client';

import Link from 'next/link';
import { useTabParam } from '@/hooks/useTabParam';
import { useState } from 'react';
import { adminDelete } from '@/api-requests/admin';
import { createComment, dismissReports, setCommentStatus } from '@/api-requests/comments';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { API_ROUTES } from '@/config/constants';
import { useAdminAction, useAdminList } from '@/hooks/useAdmin';
import { handleCopyClick, renderComment } from '@/lib/commentMarkdown';
import { fmtDateTime } from '@/lib/format';
import type { AdminComment, Paged } from '@/lib/types';
import {
  StatusBadge,
  Avatar,
  button,
  danger,
  DataState,
  ghost,
  input,
  link,
  PageTitle,
  Pager,
  ReloadArea,
  SearchBox,
  Tabs,
} from '../_components/ui';

type Tab = 'all' | 'pending' | 'hidden' | 'reported';

type CommentPage = Paged<AdminComment> & { counts: Record<Tab, number> };

export default function CommentsPage() {
  const [tab, setTab] = useTabParam<Tab>(['all', 'pending', 'hidden', 'reported']);
  const list = useAdminList<CommentPage>(API_ROUTES.admin.comments, { tab });
  const { query, search, setSearch } = list;
  const setStatus = useAdminAction(
    ({ id, status }: { id: number; status: 'visible' | 'hidden' }) => setCommentStatus(id, status),
    'Đã cập nhật bình luận',
  );
  const dismiss = useAdminAction(dismissReports, 'Đã bỏ qua báo cáo');
  const remove = useAdminAction(adminDelete, 'Đã xóa bình luận');
  const [replying, setReplying] = useState(0);
  const [reply, setReply] = useState('');
  const send = useAdminAction(
    ({ slug, id, body }: { slug: string; id: number; body: string }) => createComment(slug, body, id),
    'Đã gửi trả lời',
  );

  return (
    <>
      <PageTitle title="Bình luận" />
      <div className="flex flex-wrap items-end justify-between gap-2">
        <Tabs
          value={tab}
          onChange={setTab}
          items={(
            [
              ['all', 'Tất cả'],
              ['pending', 'Chờ duyệt'],
              ['hidden', 'Đang ẩn'],
              ['reported', 'Bị báo cáo'],
            ] as const
          ).map(([value, label]) => ({ value, label, count: query.data?.counts[value] ?? 0 }))}
        />
        <SearchBox label="Tìm bình luận" value={search} onChange={setSearch} />
      </div>
      <ReloadArea at={`${tab}-${list.page}`}>
        <DataState
          query={query}
          empty={list.q || tab !== 'all' ? 'Không có bình luận nào trong mục này.' : 'Chưa có bình luận nào.'}
        >
          {({ items }) => (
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
                {items.map((c) => (
                  <tr key={c.id}>
                    <td className="hidden md:table-cell">
                      <Avatar name={c.name} src={c.picture} vip={c.vip} />
                      <strong>{c.name}</strong>
                    </td>
                    <td>
                      <strong className="md:hidden">{c.name}</strong>
                      {c.status === 'hidden' && (
                        <span className="mr-1">
                          <StatusBadge tone="off">Đang ẩn</StatusBadge>
                        </span>
                      )}
                      {c.status === 'pending' && (
                        <span className="mr-1">
                          <StatusBadge tone="bad">Chờ duyệt</StatusBadge>
                        </span>
                      )}
                      {c.reports > 0 && <StatusBadge tone="bad">{c.reports} báo cáo</StatusBadge>}
                      <div
                        className="cmt"
                        onClick={handleCopyClick}
                        dangerouslySetInnerHTML={{ __html: renderComment(c.body) }}
                      />
                      <div className="row-actions">
                        {c.status !== 'pending' && (
                          <button
                            type="button"
                            className={link}
                            onClick={() => {
                              setReplying(c.id);
                              setReply('');
                            }}
                          >
                            Trả lời
                          </button>
                        )}
                        {c.status !== 'visible' && (
                          <button
                            type="button"
                            className={link}
                            onClick={() => setStatus.mutate({ id: c.id, status: 'visible' })}
                          >
                            Duyệt
                          </button>
                        )}
                        {c.status !== 'hidden' && (
                          <ConfirmButton
                            label={c.status === 'pending' ? 'Từ chối' : 'Bỏ duyệt'}
                            title="Ẩn bình luận"
                            question="Chỉ người viết còn thấy, kèm nhãn “Không được duyệt”. Bạn có thể duyệt lại sau."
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
                          question="Bình luận và các trả lời của nó sẽ bị xóa vĩnh viễn, người viết không được báo."
                          className={danger}
                          onConfirm={() => remove.mutate(API_ROUTES.comments.detail(c.id))}
                        />
                      </div>
                      {replying === c.id && (
                        <form
                          className="mt-2 space-y-2"
                          onSubmit={(e) => {
                            e.preventDefault();
                            send.mutate({ slug: c.slug, id: c.id, body: reply }, { onSuccess: () => setReplying(0) });
                          }}
                        >
                          <textarea
                            className={input}
                            rows={3}
                            required
                            autoFocus
                            aria-label="Nội dung trả lời"
                            value={reply}
                            onChange={(e) => setReply(e.target.value)}
                          />
                          <div className="flex gap-2">
                            <button className={button} disabled={send.isPending}>
                              Gửi trả lời
                            </button>
                            <button type="button" className={ghost} onClick={() => setReplying(0)}>
                              Hủy
                            </button>
                          </div>
                        </form>
                      )}
                    </td>
                    <td className="hidden lg:table-cell">
                      <Link href={`/${c.slug}#binh-luan`} className={link}>
                        {c.title}
                      </Link>
                    </td>
                    <td>{fmtDateTime(c.createdAt)}</td>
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
