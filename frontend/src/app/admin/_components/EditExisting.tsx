'use client';

import Link from 'next/link';
import { useTabParam } from '@/hooks/useTabParam';
import { useParams } from 'next/navigation';
import { contentPaths, type ContentKind } from '@/api-requests/admin';
import { useAdminData } from '@/hooks/useAdmin';
import type { AdminPost, FbMode } from '@/lib/types';
import { Editor } from './Editor';
import { SocialTab } from './SocialTab';
import { DataState, link, Tabs } from './ui';

type Channel = 'website' | FbMode;

const CHANNELS: { value: Channel; label: string }[] = [
  { value: 'website', label: 'Website' },
  { value: 'personal', label: 'Facebook cá nhân' },
  { value: 'tiktok', label: 'TikTok' },
  { value: 'youtube', label: 'YouTube' },
];

export function EditExisting({ kind }: { kind: ContentKind }) {
  const { id } = useParams<{ id: string }>();
  const query = useAdminData<AdminPost>(contentPaths(kind).one(id));
  const [channel, setChannel] = useTabParam<Channel>(CHANNELS.map((c) => c.value));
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
            {channel !== 'website' && <SocialTab key={channel} post={item} mode={channel} />}
          </>
        )}
      </DataState>
    </>
  );
}
