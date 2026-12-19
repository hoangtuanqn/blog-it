'use client';

import { useArticleClickActions } from '@/hooks/useArticleClickActions';
import { useArticleReadingProgress } from '@/hooks/useArticleReadingProgress';

export function ArticleEnhancer({ minutes }: { minutes: number }) {
  useArticleReadingProgress(minutes);
  useArticleClickActions();
  return null;
}
