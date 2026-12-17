'use client';

import { useEffect } from 'react';
import { recordQuestionView } from '@/api-requests/interview';
import { useArticleClickActions } from '@/hooks/useArticleClickActions';

/**
 * Gắn nút sao chép code, đưa câu đang xem vào giữa danh sách bên trái, và ghi một lượt xem thử khi câu khóa được mở
 * trọn.
 */
export function QuestionEffects({ meteredId }: { meteredId: number | null }) {
  useArticleClickActions();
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
