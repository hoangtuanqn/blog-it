'use client';

import { useRef, useState } from 'react';
import { adminDelete, uploadMedia } from '@/api-requests/admin';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { API_ROUTES } from '@/config/constants';
import { useAdminAction, useAdminData } from '@/hooks/useAdmin';
import { toast } from '@/lib/toast';
import type { MediaFile } from '@/lib/types';
import { danger, DataState, FileButton, ghost, input, PageTitle } from '../_components/ui';

async function copy(url: string) {
  try {
    await navigator.clipboard.writeText(url);
    toast('Đã chép đường dẫn');
  } catch {
    toast('Không chép được');
  }
}

export default function MediaPage() {
  const query = useAdminData<{ items: MediaFile[] }>(API_ROUTES.admin.media);
  const [folder, setFolder] = useState('');
  const [active, setActive] = useState<MediaFile | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const upload = useAdminAction((file: File) => uploadMedia(folder || 'chung', file), 'Đã tải ảnh lên');
  const remove = useAdminAction(adminDelete, 'Đã xóa ảnh');
  const folders = [...new Set(query.data?.items.map((file) => file.folder))];
  const shown = query.data?.items.filter((file) => !folder || file.folder === folder) ?? [];

  function open(file: MediaFile) {
    setActive(file);
    dialog.current?.showModal();
  }

  return (
    <>
      <PageTitle title="Thư viện">
        <FileButton label="Tải tệp mới lên" busy={upload.isPending} onFile={(file) => upload.mutate(file)} />
      </PageTitle>
      <div className="tablenav postbox !p-2">
        <select
          aria-label="Thư mục"
          value={folder}
          onChange={(e) => setFolder(e.target.value)}
          className={input}
        >
          <option value="">Tất cả thư mục</option>
          {folders.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
        <span className="displaying-num">{shown.length} mục</span>
      </div>

      <DataState query={query} empty="Chưa có ảnh nào.">
        {() => (
          <ul className="attachments">
            {shown.map((file) => (
              <li key={file.url}>
                <button type="button" className="attachment w-full" title={file.name} onClick={() => open(file)}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={file.url} alt={file.name} loading="lazy" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </DataState>

      <dialog
        ref={dialog}
        aria-label="Chi tiết tệp đính kèm"
        onClose={() => setActive(null)}
        className="m-auto w-[min(94vw,60rem)] p-0 text-[#3c434a] backdrop:bg-black/70"
      >
        {active && (
          <>
            <div className="postbox-header">
              Chi tiết tệp đính kèm
              <button type="button" className={ghost} onClick={() => dialog.current?.close()}>
                Đóng
              </button>
            </div>
            <div className="grid gap-4 p-4 md:grid-cols-[minmax(0,1fr)_16rem]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={active.url} alt={active.name} className="max-h-[60vh] w-full object-contain" />
              <div className="space-y-3 break-all">
                <p>
                  <strong>Tên tệp:</strong> {active.name}
                  <br />
                  <strong>Thư mục:</strong> {active.folder}
                </p>
                <input aria-label="Đường dẫn" readOnly value={active.url} className={input} />
                <button type="button" className={ghost} onClick={() => copy(active.url)}>
                  Sao chép đường dẫn
                </button>
                <p>
                  <ConfirmButton
                    label="Xóa vĩnh viễn"
                    title="Xóa ảnh"
                    question="Bài nào đang dùng ảnh này sẽ bị mất hình."
                    className={danger}
                    onConfirm={() => {
                      dialog.current?.close();
                      remove.mutate(API_ROUTES.admin.mediaFile(active.folder, active.name));
                    }}
                  />
                </p>
              </div>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
