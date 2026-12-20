'use client';

import { useArticleClickActions } from '@/hooks/useArticleClickActions';

/** Nút sao chép và tab trong khối mã của phần hướng dẫn. */
export function CodeActions() {
  useArticleClickActions();
  return null;
}
