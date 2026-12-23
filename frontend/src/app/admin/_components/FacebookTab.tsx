'use client';

import { useState } from 'react';
import { saveFbPost, type FbPostInput } from '@/api-requests/admin';
import { API_ROUTES, FB_PREVIEW } from '@/config/constants';
import { SITE_DOMAIN } from '@/config/site';
import { useAdminAction, useAdminData } from '@/hooks/useAdmin';
import { copyForFacebook, fbHtml, fbPlain } from '@/lib/facebook';
import { toast } from '@/lib/toast';
import type { AdminPost, FbMode, FbPost, Paged } from '@/lib/types';
import { StatusBadge, button, card, ghost, input } from './ui';

const MODE_TEXT: Record<FbMode, { hint: string; copied: string }> = {
  group: {
    hint: '3.500-7.000 ký tự. Giữ định dạng khi dán vào ô soạn nhóm: # tiêu đề, ## tiêu đề mục, **đậm**, `code`, khối code, danh sách.',
    copied: 'Đã sao chép bài (giữ định dạng), dán vào ô soạn nhóm',
  },
  personal: {
    hint: '900-1.800 ký tự, 3 dòng đầu phải có hook. Trang cá nhân chỉ nhận chữ thuần: dấu Markdown tự bỏ khi sao chép.',
    copied: 'Đã sao chép bài (chữ thuần)',
  },
};

/** Phần người xem thấy trước khi bấm “Xem thêm”. */
function visiblePart(body: string) {
  const lines = body.split('\n').slice(0, FB_PREVIEW.lines).join('\n');
  return lines.length > FB_PREVIEW.chars ? lines.slice(0, FB_PREVIEW.chars) : lines;
}

function Preview({ body, mode }: { body: string; mode: FbMode }) {
  if (mode === 'group') {
    return (
      <div
        className="space-y-2 rounded border border-line bg-bg p-3 text-sm [&_code]:rounded [&_code]:bg-card [&_code]:px-1 [&_h1]:text-base [&_h1]:font-bold [&_h2]:font-bold [&_h2]:uppercase [&_pre]:overflow-x-auto [&_pre]:rounded [&_pre]:bg-card [&_pre]:p-2 [&_ul]:list-disc [&_ul]:pl-5"
        aria-label="Xem trước trong nhóm"
        dangerouslySetInnerHTML={{ __html: fbHtml(body) }}
      />
    );
  }
  const plain = fbPlain(body);
  const shown = visiblePart(plain);
  const cut = shown.length < plain.length;
  return (
    <div className="rounded border border-line bg-bg p-3 text-sm" aria-label="Xem trước trên trang cá nhân">
      <p className="whitespace-pre-wrap break-words">{shown}</p>
      {cut && (
        <>
          <p className="my-2 border-t border-dashed border-accent pt-1 text-xs text-accent">
            … Xem thêm: Facebook cắt ở đây (ước lượng), phần dưới phải bấm mới thấy.
          </p>
          <p className="whitespace-pre-wrap break-words">{plain.slice(shown.length).replace(/^\n+/, '')}</p>
        </>
      )}
    </div>
  );
}

function FbForm({ post, mode, existing }: { post: AdminPost; mode: FbMode; existing?: FbPost }) {
  const [form, setForm] = useState<FbPostInput>({
    id: existing?.id,
    title: post.title,
    mode,
    group_name: existing?.groupName ?? '',
    post_slug: post.slug,
    body: existing?.body ?? '',
    first_comment: existing?.firstComment ?? `https://${SITE_DOMAIN}/${post.slug}`,
    status: existing?.status ?? 'draft',
  });
  const save = useAdminAction(saveFbPost, 'Đã lưu bài Facebook');
  const copyBody = async () => {
    await copyForFacebook(form.body, mode);
    toast(MODE_TEXT[mode].copied);
  };
  const copyComment = async () => {
    await navigator.clipboard.writeText(form.first_comment);
    toast('Đã sao chép bình luận đầu');
  };

  return (
    <form
      className={`${card} space-y-3 p-4`}
      onSubmit={(e) => {
        e.preventDefault();
        save.mutate(form);
      }}
    >
      <p className="text-sm text-muted">
        {MODE_TEXT[mode].hint} Nhờ Claude Code viết từ bài blog này bằng skill <code>fb-writer</code>, rồi sửa tại đây.
      </p>
      {mode === 'group' && (
        <label className="block text-sm font-medium">
          Tên nhóm
          <input
            className={`${input} mt-1`}
            value={form.group_name}
            maxLength={150}
            onChange={(e) => setForm({ ...form, group_name: e.target.value })}
          />
        </label>
      )}
      <div className="grid gap-3 lg:grid-cols-2">
        <label className="block text-sm font-medium">
          Nội dung bài ({form.body.length.toLocaleString('vi-VN')} ký tự)
          <textarea
            className={`${input} mt-1`}
            rows={24}
            value={form.body}
            onChange={(e) => setForm({ ...form, body: e.target.value })}
          />
        </label>
        <div className="text-sm font-medium">
          Xem trước
          <div className="mt-1">
            <Preview body={form.body.trim()} mode={mode} />
          </div>
        </div>
      </div>
      <label className="block text-sm font-medium">
        Bình luận đầu tiên (link bài blog; bỏ trống nếu nhóm cấm link)
        <textarea
          className={`${input} mt-1`}
          rows={3}
          value={form.first_comment}
          maxLength={2000}
          onChange={(e) => setForm({ ...form, first_comment: e.target.value })}
        />
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex min-h-11 items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={form.status === 'posted'}
            onChange={(e) => setForm({ ...form, status: e.target.checked ? 'posted' : 'draft' })}
          />
          Đã đăng lên Facebook
        </label>
        {existing && (
          <StatusBadge tone={existing.status === 'posted' ? 'ok' : 'off'}>
            {existing.status === 'posted' ? 'Đã đăng' : 'Nháp'}
          </StatusBadge>
        )}
        <span className="ml-auto flex flex-wrap gap-2">
          <button type="button" className={ghost} disabled={!form.body.trim()} onClick={copyBody}>
            Sao chép bài
          </button>
          <button type="button" className={ghost} disabled={!form.first_comment.trim()} onClick={copyComment}>
            Sao chép bình luận đầu
          </button>
          <button className={button} disabled={save.isPending || !form.body.trim()}>
            {save.isPending ? 'Đang lưu…' : 'Lưu'}
          </button>
        </span>
      </div>
    </form>
  );
}

export function FacebookTab({ post, mode }: { post: AdminPost; mode: FbMode }) {
  const query = useAdminData<Paged<FbPost>>(API_ROUTES.admin.fbPosts, { post_slug: post.slug, mode, perPage: 1 });
  if (query.isPending) return <p className="p-4 text-sm text-muted">Đang tải…</p>;
  if (query.error) return <p className="notice notice-error">{query.error.message}</p>;
  const existing = query.data?.items[0];
  return <FbForm key={existing?.id ?? 'new'} post={post} mode={mode} existing={existing} />;
}
