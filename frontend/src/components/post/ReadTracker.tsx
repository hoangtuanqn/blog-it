'use client';

import { useEffect } from 'react';
import { useTrackRead } from '@/hooks/useReading';
import { useMe } from '@/hooks/useMe';

export function ReadTracker({ slug }: { slug: string }) {
  const me = useMe();
  const { mutate } = useTrackRead();
  useEffect(() => {
    if (me) mutate(slug);
  }, [me, slug, mutate]);
  return null;
}
