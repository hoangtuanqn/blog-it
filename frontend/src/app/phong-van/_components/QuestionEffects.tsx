'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { recordQuestionView } from '@/api-requests/interview';
import { useArticleClickActions } from '@/hooks/useArticleClickActions';

type Props = { meteredId: number | null; prevHref: string | null; nextHref: string | null };

/**
 * Gắn nút sao chép code, phím ← → chuyển câu, đưa câu đang xem vào giữa danh sách bên trái, và ghi một lượt xem thử khi
 * câu khóa được mở trọn.
 */
export function QuestionEffects({ meteredId, prevHref, nextHref }: Props) {
  const router = useRouter();
  useArticleClickActions();
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      // Alt+← là "quay lại" của trình duyệt; trong ô nhập, khối code hay popup thì mũi tên có việc khác
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if ((event.target as Element).closest('input, textarea, pre, dialog, .table-wrap')) return;
      const href = event.key === 'ArrowLeft' ? prevHref : event.key === 'ArrowRight' ? nextHref : null;
      if (href) router.push(href);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [router, prevHref, nextHref]);
  useEffect(() => {
    // chỉ cuộn trong danh sách; scrollIntoView sẽ kéo cả trang
    const current = document.querySelector<HTMLElement>('[data-outline] [aria-current]');
    const list = current?.closest<HTMLElement>('[data-outline]');
    if (current && list) list.scrollTop = current.offsetTop - list.clientHeight / 2 + current.offsetHeight / 2;
  }, []);
  useEffect(() => {
    // lỗi mạng chỉ làm người xem được thêm một lượt, không cần báo
    if (meteredId) recordQuestionView(meteredId).catch(() => {});
  }, [meteredId]);
  return null;
}
