'use client';

import { useState } from 'react';
import { adminDelete, uploadMedia } from '@/api-requests/admin';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { API_ROUTES } from '@/config/constants';
import { useAdminAction, useAdminData } from '@/hooks/useAdmin';
import { toast } from '@/lib/toast';
import type { MediaFile } from '@/lib/types';
import { card, danger, DataState, ghost, input, link, PageTitle } from '../_components/ui';

export default function MediaPage() {
  const query = useAdminData<{ items: MediaFile[] }>(API_ROUTES.admin.media);
  const [folder, setFolder] = useState('');
  const upload = useAdminAction((file: File) => uploadMedia(folder || 'chung', file), 'Đã tải ảnh lên');
  const remove = useAdminAction(adminDelete, 'Đã xóa ảnh');
  const folders = [...new Set(query.data?.items.map((file) => file.folder))];

  async function copy(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      toast('Đã chép đường dẫn');
    } catch {
      toast('Không chép được');
    }
  }

  return (
    <>
      <PageTitle title="Thư viện ảnh">
        <div className="flex flex-wrap items-center gap-2">
          <input
            list="folders"
            value={folder}
            onChange={(e) => setFolder(e.target.value)}
            placeholder="Thư mục (mặc định: chung)"
            aria-label="Thư mục"
            className={`${input} w-56`}
          />
          <datalist id="folders">
            {folders.map((name) => (
              <option key={name} value={name} />
            ))}
          </datalist>
          <label className={`${ghost} cursor-pointer`}>
            {upload.isPending ? 'Đang tải…' : 'Tải ảnh lên'}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              className="sr-only"
              disabled={upload.isPending}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) upload.mutate(file);
                e.target.value = '';
              }}
            />
          </label>
        </div>
      </PageTitle>
      <DataState query={query} empty="Chưa có ảnh nào.">
        {({ items }) => (
          <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {items
              .filter((file) => !folder || file.folder.startsWith(folder))
              .map((file) => (
                <li key={file.url} className={`${card} overflow-hidden`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={file.url} alt={file.name} loading="lazy" className="aspect-video w-full object-cover" />
                  <div className="px-3 py-1">
                    <p className="truncate text-xs text-muted" title={`${file.folder}/${file.name}`}>
                      {file.folder}/{file.name}
                    </p>
                    <p className="flex gap-4">
                      <button type="button" className={link} onClick={() => copy(file.url)}>
                        Chép link
                      </button>
                      <ConfirmButton
                        label="Xóa"
                        title="Xóa ảnh"
                        question="Bài nào đang dùng ảnh này sẽ bị mất hình."
                        className={danger}
                        onConfirm={() => remove.mutate(API_ROUTES.admin.mediaFile(file.folder, file.name))}
                      />
                    </p>
                  </div>
                </li>
              ))}
          </ul>
        )}
      </DataState>
    </>
  );
}
