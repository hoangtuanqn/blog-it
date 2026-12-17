'use client';

import { Suspense } from 'react';
import { ContentList } from '../_components/ContentList';

export default function PagesPage() {
  return (
    <Suspense>
      <ContentList kind="page" />
    </Suspense>
  );
}
