'use client';

import { useState } from 'react';
import { saveFbPost, type FbPostInput } from '@/api-requests/admin';
import { API_ROUTES, BRAND_HASHTAGS, FB_PREVIEW, SOCIAL_LIMITS } from '@/config/constants';
import { SITE_DOMAIN } from '@/config/site';
import { useAdminAction, useAdminData } from '@/hooks/useAdmin';
import { fbPlain } from '@/lib/facebook';
import { toast } from '@/lib/toast';
import type { AdminPost, FbMode, FbPost, Paged } from '@/lib/types';
import { button, card, ghost, input } from './ui';

const MODE_TEXT: Record<FbMode, { name: string; hint: string; body: string }> = {
  personal: {
    name: 'Facebook cá nhân',
    hint: '900-1.800 ký tự, 3 dòng đầu phải có hook. Dấu Markdown tự bỏ khi sao chép.',
    body: 'Nội dung bài',
  },
  tiktok: {
    name: 'TikTok',
    hint: 'Dòng đầu chứa từ khóa người ta gõ tìm. 5 hashtag: 3 chủ đề rồi 2 thương hiệu. Link trong mô tả không bấm được.',
    body: 'Mô tả video (kèm hashtag)',
  },
  youtube: {
    name: 'YouTube',
    hint: 'Hai dòng đầu nói video giải quyết gì, rồi link bài và hashtag (chủ đề trước, thương hiệu sau). Video ngang: link trong mô tả bấm được.',
    body: 'Mô tả video (kèm hashtag)',
  },
};

/** Phần người xem thấy trước khi bấm “Xem thêm”. */
function visiblePart(body: string) {
  const lines = body.split('\n').slice(0, FB_PREVIEW.lines).join('\n');
  return lines.length > FB_PREVIEW.chars ? lines.slice(0, FB_PREVIEW.chars) : lines;
}

function Preview({ body }: { body: string }) {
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

/** TikTok: ảnh dọc do skill video-post vẽ. YouTube là video ngang nên dùng bìa 16:9 của bài. */
function VideoCover({ post, mode, stamp }: { post: AdminPost; mode: 'tiktok' | 'youtube'; stamp: string }) {
  const [missing, setMissing] = useState(false);
  const vertical = mode === 'tiktok';
  // bìa bài lưu AVIF kèm bản PNG cùng tên; nền tảng video nhận PNG chắc chắn hơn
  const url = vertical ? `/media/${post.slug}/tiktok-cover.png` : post.thumbnail.replace(/\.avif$/i, '.png');
  if (missing || !url) {
    return (
      <p className="text-sm text-muted">
        Chưa có ảnh bìa {vertical ? '9:16' : '16:9'}. Nhờ Claude Code vẽ cho bài này.
      </p>
    );
  }
  return (
    <figure className={`space-y-2 ${vertical ? 'w-48' : 'w-full max-w-sm'}`}>
      {/* ?v: vẽ lại ảnh cùng tên thì trình duyệt vẫn lấy bản mới sau khi lưu lại bài */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`${url}?v=${encodeURIComponent(stamp)}`}
        alt={`Ảnh bìa video ${vertical ? '9:16' : '16:9'}`}
        width={vertical ? 1080 : 1280}
        height={vertical ? 1920 : 720}
        className="h-auto w-full rounded border border-line"
        onError={() => setMissing(true)}
      />
      <a className={ghost} href={url} download={`${post.slug}-${vertical ? '9x16' : '16x9'}.png`}>
        Tải ảnh bìa
      </a>
    </figure>
  );
}

function FbForm({ post, mode, existing }: { post: AdminPost; mode: FbMode; existing?: FbPost }) {
  const [form, setForm] = useState<FbPostInput>({
    id: existing?.id,
    title: existing?.title ?? (mode === 'youtube' && post.title.length > SOCIAL_LIMITS.youtube.title ? '' : post.title),
    mode,
    post_slug: post.slug,
    body: existing?.body ?? (mode === 'personal' ? '' : `\n\n${BRAND_HASHTAGS.join(' ')}`),
    first_comment: existing?.firstComment ?? (mode === 'personal' ? `https://${SITE_DOMAIN}/${post.slug}` : ''),
  });
  const save = useAdminAction(saveFbPost, `Đã lưu bản ${MODE_TEXT[mode].name}`);
  const copy = async (value: string, done: string) => {
    await navigator.clipboard.writeText(value);
    toast(done);
  };
  const limit = SOCIAL_LIMITS[mode];
  const hashtags = form.body.match(/(?<![^\s])#[\p{L}\p{M}\p{N}_]+/gu)?.length ?? 0;
  const over = form.body.length > limit.body || (limit.hashtags > 0 && hashtags > limit.hashtags);
  const used = form.body.toLowerCase().split(/\s+/);
  const missing = mode === 'personal' ? [] : BRAND_HASHTAGS.filter((tag) => !used.includes(tag));
  const commentName = mode === 'personal' ? 'bình luận đầu' : 'bình luận ghim';

  return (
    <form
      className={`${card} space-y-3 p-4`}
      onSubmit={(e) => {
        e.preventDefault();
        save.mutate(form);
      }}
    >
      <p className="text-sm text-muted">
        {MODE_TEXT[mode].hint} Nhờ Claude Code viết từ bài blog này bằng skill{' '}
        <code>{mode === 'personal' ? 'fb-writer' : 'video-post'}</code>, rồi sửa tại đây.
      </p>
      {mode !== 'personal' && <VideoCover post={post} mode={mode} stamp={existing?.updatedAt ?? ''} />}
      {mode === 'youtube' && (
        <label className="block text-sm font-medium">
          Tiêu đề video ({form.title.length}/{SOCIAL_LIMITS.youtube.title})
          <input
            className={`${input} mt-1`}
            value={form.title}
            maxLength={SOCIAL_LIMITS.youtube.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
        </label>
      )}
      <div className={mode === 'personal' ? 'grid gap-3 lg:grid-cols-2' : ''}>
        <label className="block text-sm font-medium">
          {MODE_TEXT[mode].body} ({form.body.length.toLocaleString('vi-VN')}
          {mode !== 'personal' && `/${limit.body.toLocaleString('vi-VN')}`} ký tự
          {limit.hashtags > 0 && `, ${hashtags}/${limit.hashtags} hashtag`})
          <textarea
            className={`${input} mt-1`}
            rows={mode === 'tiktok' ? 8 : 24}
            value={form.body}
            aria-invalid={over}
            onChange={(e) => setForm({ ...form, body: e.target.value })}
          />
        </label>
        {mode === 'personal' && (
          <div className="text-sm font-medium">
            Xem trước
            <div className="mt-1">
              <Preview body={form.body.trim()} />
            </div>
          </div>
        )}
      </div>
      {over && <p className="notice notice-error">Vượt giới hạn của {MODE_TEXT[mode].name}, chưa lưu được.</p>}
      {missing.length > 0 && <p className="notice notice-error">Thiếu hashtag thương hiệu: {missing.join(' ')}</p>}
      <label className="block text-sm font-medium">
        {mode === 'personal' ? 'Bình luận đầu tiên (link bài blog)' : 'Bình luận ghim'}
        <textarea
          className={`${input} mt-1`}
          rows={3}
          value={form.first_comment}
          maxLength={2000}
          onChange={(e) => setForm({ ...form, first_comment: e.target.value })}
        />
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <span className="ml-auto flex flex-wrap gap-2">
          {mode === 'youtube' && (
            <button
              type="button"
              className={ghost}
              disabled={!form.title.trim()}
              onClick={() => copy(form.title, 'Đã sao chép tiêu đề')}
            >
              Sao chép tiêu đề
            </button>
          )}
          <button
            type="button"
            className={ghost}
            disabled={!form.body.trim()}
            onClick={() => copy(mode === 'personal' ? fbPlain(form.body) : form.body, 'Đã sao chép nội dung')}
          >
            Sao chép nội dung
          </button>
          <button
            type="button"
            className={ghost}
            disabled={!form.first_comment.trim()}
            onClick={() => copy(form.first_comment, `Đã sao chép ${commentName}`)}
          >
            Sao chép {commentName}
          </button>
          <button
            className={button}
            disabled={save.isPending || over || missing.length > 0 || !form.title.trim() || !form.body.trim()}
          >
            {save.isPending ? 'Đang lưu…' : 'Lưu'}
          </button>
        </span>
      </div>
    </form>
  );
}

export function SocialTab({ post, mode }: { post: AdminPost; mode: FbMode }) {
  const query = useAdminData<Paged<FbPost>>(API_ROUTES.admin.fbPosts, { post_slug: post.slug, mode, perPage: 1 });
  if (query.isPending) return <p className="p-4 text-sm text-muted">Đang tải…</p>;
  if (query.error) return <p className="notice notice-error">{query.error.message}</p>;
  const existing = query.data?.items[0];
  return <FbForm key={existing?.id ?? 'new'} post={post} mode={mode} existing={existing} />;
}
