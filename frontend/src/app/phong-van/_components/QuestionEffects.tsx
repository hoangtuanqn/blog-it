'use client';

import { useEffect } from 'react';
import { recordQuestionView } from '@/api-requests/interview';
import { useArticleClickActions } from '@/hooks/useArticleClickActions';

/** Gắn nút sao chép code, và ghi một lượt xem thử khi câu khóa được mở trọn. */
export function QuestionEffects({ meteredId }: { meteredId: number | null }) {
  useArticleClickActions();
  useEffect(() => {
    // lỗi mạng chỉ làm người xem được thêm một lượt, không cần báo
    if (meteredId) recordQuestionView(meteredId).catch(() => {});
  }, [meteredId]);
  return null;
}
