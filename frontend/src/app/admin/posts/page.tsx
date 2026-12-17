'use client';

import { Suspense } from 'react';
import { ContentList } from '../_components/ContentList';

export default function PostsPage() {
  return (
    <Suspense>
      <ContentList kind="post" />
    </Suspense>
  );
}
