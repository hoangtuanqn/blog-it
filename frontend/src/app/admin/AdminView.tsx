'use client';

import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { Gate } from '@/components/ui/Gate';
import { LinesSkeleton } from '@/components/ui/Skeleton';
import { useDismissReports, useReports, useSetCommentStatus } from '@/hooks/useAdminReports';
import { useDeleteComment } from '@/hooks/useComments';
import { handleCopyClick, renderComment } from '@/lib/commentMarkdown';
import { toast } from '@/lib/toast';
import Link from 'next/link';

function Reports() {
  const { data: items, isPending } = useReports();
  const setStatus = useSetCommentStatus();
  const dismiss = useDismissReports();
  const remove = useDeleteComment();
  const notify = (ok: string) => ({ onSuccess: () => toast(ok), onError: (e: Error) => toast(e.message) });

  if (isPending) return <LinesSkeleton n={4} />;
  if (!items?.length) return <p className="text-muted">Chưa có bình luận nào bị báo cáo.</p>;
  return (
    <ul className="divide-y divide-line">
      {items.map((c) => (
        <li key={c.id} className="py-4 text-sm">
          <div className="cmt" onClick={handleCopyClick} dangerouslySetInnerHTML={{ __html: renderComment(c.body) }} />
          <p className="mt-1 text-xs text-muted">
            {c.name} · {c.reports} báo cáo ·{' '}
            <Link href={`/${c.slug}#binh-luan`} className="hover:text-accent">
              Xem bài
            </Link>
            {c.status === 'hidden' && <span className="ml-2 rounded bg-line px-1.5 py-0.5">Đang ẩn</span>}
          </p>
          <p className="mt-2 flex flex-wrap gap-4 text-xs text-muted">
            {c.status === 'hidden' ? (
              <button
                type="button"
                onClick={() => setStatus.mutate({ id: c.id, status: 'visible' }, notify('Đã hiện lại'))}
                className="hover:text-accent"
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
                onConfirm={() => setStatus.mutate({ id: c.id, status: 'hidden' }, notify('Đã ẩn bình luận'))}
              />
            )}
            <button
              type="button"
              onClick={() => dismiss.mutate(c.id, notify('Đã bỏ qua báo cáo'))}
              className="hover:text-accent"
            >
              Bỏ qua báo cáo
            </button>
            <ConfirmButton
              label="Xóa hẳn"
              title="Xóa hẳn bình luận"
              question="Bình luận và các trả lời của nó sẽ bị xóa vĩnh viễn."
              onConfirm={() => remove.mutate(c.id, notify('Đã xóa bình luận'))}
            />
          </p>
        </li>
      ))}
    </ul>
  );
}

export function AdminView() {
  return <Gate admin>{() => <Reports />}</Gate>;
}
