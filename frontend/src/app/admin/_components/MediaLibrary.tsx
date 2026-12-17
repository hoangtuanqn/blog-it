'use client';

import { useEffect, useRef, useState } from 'react';
import { adminDelete, uploadMedia } from '@/api-requests/admin';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { API_ROUTES, MEDIA_PAGE_SIZE } from '@/config/constants';
import { useAdminAction, useAdminList } from '@/hooks/useAdmin';
import { toast } from '@/lib/toast';
import type { MediaFile, Paged } from '@/lib/types';
import { button, danger, DataState, ghost, input, link, Pager, ReloadArea } from './ui';

async function copy(url: string) {
  try {
    await navigator.clipboard.writeText(url);
    toast('Đã chép đường dẫn');
  } catch {
    toast('Không chép được');
  }
}

type LibraryProps = { folder: string; onPick?: (url: string) => void; pickLabel?: string };

/** Lưới ảnh dùng chung cho trang Thư viện và hộp chọn ảnh trong trình soạn thảo. */
function Library({ folder, onPick, pickLabel }: LibraryProps) {
  const [filter, setFilter] = useState('');
  const list = useAdminList<Paged<MediaFile> & { folders: string[] }>(
    API_ROUTES.admin.media,
    { folder: filter },
    MEDIA_PAGE_SIZE,
  );
  const { query, search, setSearch } = list;
  const [uploading, setUploading] = useState(false);
  const [over, setOver] = useState(false);
  const [multi, setMulti] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const upload = useAdminAction((file: File) => uploadMedia(filter || folder, file), 'Đã tải ảnh lên');
  const remove = useAdminAction(async (files: MediaFile[]) => {
    for (const file of files) await adminDelete(API_ROUTES.admin.mediaFile(file.folder, file.name));
  }, 'Đã xóa ảnh');
  const folders = query.data?.folders ?? [];
  const shown = query.data?.items ?? [];
  const chosen = shown.filter((file) => selected.includes(file.url));
  const active = !multi && chosen.length === 1 ? chosen[0] : null;

  async function addFiles(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    list.setPage(1);
    for (const file of Array.from(files)) {
      try {
        const url = await upload.mutateAsync(file);
        setSelected([url]);
      } catch {
        // lỗi đã được useAdminAction báo, tiếp tục với tệp sau
      }
    }
    setUploading(false);
  }

  function toggle(url: string) {
    if (!multi) setSelected(selected[0] === url ? [] : [url]);
    else setSelected(selected.includes(url) ? selected.filter((u) => u !== url) : [...selected, url]);
  }

  return (
    <>
      <div
        className={`uploader ${over ? 'over' : ''}`}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          addFiles(e.dataTransfer.files);
        }}
      >
        <p className="text-lg">{uploading ? 'Đang tải lên…' : 'Thả tệp để tải lên'}</p>
        <label className={`${ghost} cursor-pointer`}>
          Chọn tệp
          <input
            type="file"
            multiple
            accept="image/png,image/jpeg,image/webp,image/gif"
            className="sr-only"
            disabled={uploading}
            onChange={(e) => {
              addFiles(e.target.files);
              e.target.value = '';
            }}
          />
        </label>
        <p className="text-muted">Ảnh PNG, JPG, WebP, GIF. Tối đa 5 MB mỗi tệp.</p>
      </div>

      <div className="media-toolbar">
        <select aria-label="Thư mục" value={filter} onChange={(e) => setFilter(e.target.value)} className={input}>
          <option value="">Tất cả thư mục</option>
          {folders.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
        {!onPick && (
          <button
            type="button"
            className={ghost}
            onClick={() => {
              setMulti(!multi);
              setSelected([]);
            }}
          >
            {multi ? 'Hủy' : 'Chọn nhiều'}
          </button>
        )}
        {multi && !!chosen.length && (
          <ConfirmButton
            label={`Xóa vĩnh viễn (${chosen.length})`}
            title="Xóa ảnh"
            question="Bài nào đang dùng các ảnh này sẽ bị mất hình."
            className={ghost}
            onConfirm={() => remove.mutate(chosen, { onSuccess: () => setSelected([]) })}
          />
        )}
        <span className="ml-auto text-muted">{list.total} mục</span>
        <input
          type="search"
          className={input}
          aria-label="Tìm tệp"
          placeholder="Tìm tệp"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className={`grid items-start gap-4 ${active ? 'md:grid-cols-[minmax(0,1fr)_16rem]' : ''}`}>
        <ReloadArea at={list.page}>
          <DataState query={query} empty={list.q || filter ? 'Không tìm thấy ảnh nào.' : 'Chưa có ảnh nào.'}>
            {() => (
              <ul className="attachments">
                {shown.map((file) => (
                  <li key={file.url}>
                    <button
                      type="button"
                      className="attachment"
                      title={file.name}
                      aria-pressed={selected.includes(file.url)}
                      onClick={() => toggle(file.url)}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={file.url} alt={file.name} loading="lazy" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </DataState>
          <div className="tablenav">
            <Pager
              {...list}
              setPage={(page) => {
                setSelected([]);
                list.setPage(page);
              }}
            />
          </div>
        </ReloadArea>
        {active && (
          <aside className="postbox sticky top-20 space-y-2 break-all p-3">
            <p className="font-semibold">Chi tiết tệp đính kèm</p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={active.url} alt={active.name} className="max-h-40 w-full object-contain" />
            <p>
              {active.name}
              <br />
              <span className="text-muted">Thư mục: {active.folder}</span>
            </p>
            <input aria-label="Đường dẫn tệp" readOnly value={active.url} className={input} />
            <button type="button" className={link} onClick={() => copy(active.url)}>
              Sao chép đường dẫn
            </button>
            <div className="flex flex-wrap justify-between gap-2">
              <ConfirmButton
                label="Xóa vĩnh viễn"
                title="Xóa ảnh"
                question="Bài nào đang dùng ảnh này sẽ bị mất hình."
                className={danger}
                onConfirm={() => remove.mutate([active], { onSuccess: () => setSelected([]) })}
              />
              {onPick && (
                <button type="button" className={button} onClick={() => onPick(active.url)}>
                  {pickLabel}
                </button>
              )}
            </div>
          </aside>
        )}
      </div>
    </>
  );
}

export const MediaLibrary = () => <Library folder="chung" />;

type PickerProps = Required<LibraryProps> & { title: string; onClose: () => void };

export function MediaPicker({ title, onClose, ...library }: PickerProps) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-label={title}
      onClose={(e) => {
        // hộp xác nhận xóa nằm bên trong cũng phát sự kiện close
        if (e.target === dialog.current) onClose();
      }}
      className="m-auto h-[90dvh] w-[min(96vw,70rem)] max-w-none overflow-y-auto p-0 text-[#3c434a] backdrop:bg-black/70"
    >
      <div className="postbox-header sticky top-0 z-10 bg-white">
        {title}
        <button type="button" className="icon-button" aria-label="Đóng" onClick={() => dialog.current?.close()}>
          ×
        </button>
      </div>
      <div className="bg-[#f0f0f0] p-4">
        <Library {...library} />
      </div>
    </dialog>
  );
}
