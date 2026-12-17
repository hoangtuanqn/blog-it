'use client';

import type { ReactNode } from 'react';
import { LinesSkeleton } from './Skeleton';
import { useMe } from '@/hooks/useMe';
import { openLogin } from '@/lib/auth';
import type { Me } from '@/lib/types';

export function Gate({ admin, children }: { admin?: boolean; children: (me: Me) => ReactNode }) {
  const me = useMe();
  if (me === undefined) return <LinesSkeleton />;
  if (!me)
    return (
      <p className="rounded-xl border border-line bg-card px-4 py-3 text-sm text-muted">
        <button type="button" onClick={openLogin} className="font-semibold text-accent hover:underline">
          Đăng nhập
        </button>{' '}
        để xem trang này.
      </p>
    );
  if (admin && !me.isAdmin) return <p className="text-muted">Bạn không có quyền xem trang này.</p>;
  return <>{children(me)}</>;
}
