'use client';

import { MediaLibrary } from '../_components/MediaLibrary';
import { PageTitle } from '../_components/ui';

export default function MediaPage() {
  return (
    <>
      <PageTitle title="Thư viện" />
      <MediaLibrary />
    </>
  );
}
