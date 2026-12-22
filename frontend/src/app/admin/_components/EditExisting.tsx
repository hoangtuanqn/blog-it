'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { contentPaths, type ContentKind } from '@/api-requests/admin';
import { useAdminData } from '@/hooks/useAdmin';
import type { AdminPost } from '@/lib/types';
import { Editor } from './Editor';
import { FacebookTab } from './FacebookTab';
import { DataState, link, Tabs } from './ui';

type Channel = 'website' | 'personal' | 'group';

const CHANNELS: { value: Channel; label: string }[] = [
  { value: 'website', label: 'Website' },
  { value: 'personal', label: 'Facebook cá nhân' },
  { value: 'group', label: 'Facebook nhóm' },
];

export function EditExisting({ kind }: { kind: ContentKind }) {
  const { id } = useParams<{ id: string }>();
  const query = useAdminData<AdminPost>(contentPaths(kind).one(id));
  const [channel, setChannel] = useState<Channel>('website');
  return (
    <>
      {query.error && (
        <Link href={`/admin/${kind}s`} className={`${link} m-4`}>
          ← Về danh sách
        </Link>
      )}
      <DataState query={query} empty="">
        {(item) => (
          <>
            {kind === 'post' && <Tabs items={CHANNELS} value={channel} onChange={setChannel} />}
            {/* giữ Editor luôn mở (chỉ ẩn) để chuyển tab không mất phần đang sửa */}
            <div hidden={channel !== 'website'}>
              <Editor key={item.id} kind={kind} post={item} />
            </div>
            {channel !== 'website' && <FacebookTab key={channel} post={item} mode={channel} />}
          </>
        )}
      </DataState>
    </>
  );
}
