'use client';

import { useState } from 'react';
import { adminDelete, saveAd, uploadMedia, type AdInput } from '@/api-requests/admin';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { API_ROUTES } from '@/config/constants';
import { useAdminAction, useAdminData } from '@/hooks/useAdmin';
import type { AdminAd } from '@/lib/types';
import {
  StatusBadge,
  button,
  card,
  danger,
  DataState,
  FileButton,
  ghost,
  input,
  link,
  PageTitle,
} from '../_components/ui';

const EMPTY: AdInput = { title: '', link: '', image: '', image_wide: '', keywords: '', active: 1 };

const FIELDS = [
  { key: 'title', label: 'Tên quảng cáo' },
  { key: 'link', label: 'Link affiliate (https://…)' },
  { key: 'image', label: 'Ảnh banner (nên dùng ảnh ngang 1200×630)' },
  { key: 'image_wide', label: 'Ảnh ngang 728×90, chỉ hiện trên máy tính (bỏ trống nếu không có)' },
  { key: 'keywords', label: 'Từ khóa khớp với thẻ hoặc chuyên mục bài, cách nhau bằng dấu phẩy' },
] as const;

export default function AdsPage() {
  const query = useAdminData<{ items: AdminAd[] }>(API_ROUTES.admin.ads);
  const [form, setForm] = useState<AdInput | null>(null);
  const save = useAdminAction(saveAd, 'Đã lưu quảng cáo');
  const remove = useAdminAction(adminDelete, 'Đã xóa quảng cáo');
  const upload = useAdminAction((file: File) => uploadMedia('ads', file), 'Đã tải ảnh lên');

  return (
    <>
      <PageTitle title="Quảng cáo">
        <button type="button" className={`${ghost} page-title-action`} onClick={() => setForm(EMPTY)}>
          Thêm quảng cáo
        </button>
      </PageTitle>
      <p className="mb-4 text-sm text-muted">
        Bài dài hiện 2 banner, bài ngắn 1. Sản phẩm khớp nhiều từ khóa được ưu tiên; hai banner trong một bài luôn khác
        sản phẩm.
      </p>

      {form && (
        <form
          className={`${card} mb-6 space-y-3 p-4`}
          onSubmit={(e) => {
            e.preventDefault();
            save.mutate(form, { onSuccess: () => setForm(null) });
          }}
        >
          {FIELDS.map(({ key, label }) => (
            <label key={key} className="block text-sm font-medium">
              {label}
              <input
                className={`${input} mt-1`}
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
              />
            </label>
          ))}
          <div className="flex flex-wrap items-center gap-3">
            <FileButton
              label="Tải banner"
              busy={upload.isPending}
              onFile={(file) =>
                upload.mutate(file, { onSuccess: (image) => setForm((current) => current && { ...current, image }) })
              }
            />
            <label className="flex min-h-11 items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={!!form.active}
                onChange={(e) => setForm({ ...form, active: e.target.checked ? 1 : 0 })}
              />
              Đang bật
            </label>
            <span className="ml-auto flex gap-2">
              <button type="button" className={ghost} onClick={() => setForm(null)}>
                Hủy
              </button>
              <button className={button} disabled={save.isPending}>
                {save.isPending ? 'Đang lưu…' : 'Lưu'}
              </button>
            </span>
          </div>
        </form>
      )}

      <DataState query={query} empty="Chưa có quảng cáo nào.">
        {({ items }) => (
          <ul className="grid gap-4 md:grid-cols-2">
            {items.map((ad) => (
              <li key={ad.id} className={`${card} overflow-hidden`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={ad.image}
                  alt={ad.title}
                  loading="lazy"
                  className="aspect-[1200/630] w-full bg-card object-contain"
                />
                <div className="px-4 py-2 text-sm">
                  <p className="font-semibold">{ad.title}</p>
                  <p className="text-xs text-muted">
                    <StatusBadge tone={ad.active ? 'ok' : 'off'}>{ad.active ? 'Đang bật' : 'Đang tắt'}</StatusBadge>{' '}
                    {ad.clicks} lượt bấm · {ad.keywords}
                  </p>
                  <p className="flex gap-4">
                    <button type="button" className={link} onClick={() => setForm(ad)}>
                      Sửa
                    </button>
                    <a href={ad.link} target="_blank" rel="noopener noreferrer" className={link}>
                      Mở link
                    </a>
                    <ConfirmButton
                      label="Xóa"
                      title="Xóa quảng cáo"
                      question={`“${ad.title}” và số lượt bấm của nó sẽ bị xóa.`}
                      className={danger}
                      onConfirm={() => remove.mutate(API_ROUTES.admin.ad(ad.id))}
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
