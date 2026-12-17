'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { contentPaths, type ContentKind } from '@/api-requests/admin';
import { useAdminData } from '@/hooks/useAdmin';
import type { AdminPost } from '@/lib/types';
import { Editor } from './Editor';
import { DataState, link } from './ui';

export function EditExisting({ kind }: { kind: ContentKind }) {
  const { id } = useParams<{ id: string }>();
  const query = useAdminData<AdminPost>(contentPaths(kind).one(id));
  return (
    <>
      {query.error && (
        <Link href={`/admin/${kind}s`} className={`${link} m-4`}>
          ← Về danh sách
        </Link>
      )}
      <DataState query={query} empty="">
        {(item) => <Editor key={item.id} kind={kind} post={item} />}
      </DataState>
    </>
  );
}
