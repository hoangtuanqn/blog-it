'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { LuBold, LuCode, LuHeading2, LuItalic, LuLink, LuList, LuQuote } from 'react-icons/lu';
import { savePost, uploadMedia } from '@/api-requests/admin';
import { AUTHOR } from '@/config/site';
import { useAdminAction } from '@/hooks/useAdmin';
import { useTextareaFormatting } from '@/hooks/useTextareaFormatting';
import { renderMarkdown, slugify } from '@/lib/markdown';
import type { AdminPost, PostInput, PostStatus } from '@/lib/types';
import { Box, button, card, FileButton, ghost, input, link, PageTitle } from './ui';

const EMPTY: PostInput = {
  slug: '',
  title: '',
  meta_description: '',
  lede: '',
  category: '',
  thumbnail: '',
  author: AUTHOR.name,
  status: 'draft',
  content_md: '',
  created_at: '',
  tags: [],
};

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm font-medium">
      {label}
      {hint && <span className="ml-2 font-normal text-muted">{hint}</span>}
      <span className="mt-1 block">{children}</span>
    </label>
  );
}

export function PostEditor({ post }: { post?: AdminPost }) {
  const router = useRouter();
  const [form, setForm] = useState<PostInput>(post ?? EMPTY);
  const [tagText, setTagText] = useState((post?.tags ?? []).join(', '));
  const [preview, setPreview] = useState(false);
  const [dirty, setDirty] = useState(false);

  const set = (patch: Partial<PostInput>) => {
    setForm((current) => ({ ...current, ...patch }));
    setDirty(true);
  };

  const { textareaRef, wrapSelection, insertAtCursor, prefixLine } = useTextareaFormatting({
    value: form.content_md,
    onChange: (content_md) => set({ content_md }),
  });

  const save = useAdminAction(savePost, 'Đã lưu bài');
  const upload = useAdminAction((file: File) => uploadMedia(form.slug || 'chung', file), 'Đã tải ảnh lên');

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener('beforeunload', warn);
    return () => removeEventListener('beforeunload', warn);
  }, [dirty]);

  function submit(status: PostStatus) {
    const tags = tagText.split(',').filter((tag) => tag.trim());
    save.mutate(
      { ...form, status, tags, id: post?.id },
      {
        onSuccess: ({ id }) => {
          setDirty(false);
          setForm((current) => ({ ...current, status }));
          if (!post) router.replace(`/admin/posts/${id}`);
        },
      },
    );
  }

  function insertImage(file: File) {
    upload.mutate(file, { onSuccess: (url) => insertAtCursor(`\n\n![Mô tả ảnh](${url})\n\n`) });
  }

  const published = form.status === 'published';
  const rendered = preview ? renderMarkdown(form.content_md) : null;

  const tools = [
    { label: 'In đậm', Icon: LuBold, run: () => wrapSelection('**', '**', 'chữ đậm') },
    { label: 'In nghiêng', Icon: LuItalic, run: () => wrapSelection('*', '*', 'chữ nghiêng') },
    { label: 'Tiêu đề mục', Icon: LuHeading2, run: () => prefixLine('## ') },
    { label: 'Liên kết', Icon: LuLink, run: () => wrapSelection('[', '](https://)', 'chữ liên kết') },
    { label: 'Trích dẫn', Icon: LuQuote, run: () => prefixLine('> ') },
    { label: 'Khối code', Icon: LuCode, run: () => wrapSelection('\n```\n', '\n```\n', 'code') },
    { label: 'Danh sách', Icon: LuList, run: () => prefixLine('- ') },
  ];

  return (
    <>
      <PageTitle title={post ? 'Chỉnh sửa bài viết' : 'Thêm bài viết'} />

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_17.5rem]">
        <div className="min-w-0 space-y-3">
          <input
            aria-label="Tiêu đề"
            placeholder="Thêm tiêu đề"
            className={`${input} !py-2 !text-xl`}
            value={form.title}
            onChange={(e) => {
              const title = e.target.value;
              // bài mới: slug đi theo tiêu đề cho tới khi người viết tự sửa slug
              const follow = !post && form.slug === slugify(form.title);
              set(follow ? { title, slug: slugify(title) } : { title });
            }}
          />
          <label className="flex items-center gap-2 text-[13px] text-muted">
            <span className="shrink-0">
              <strong>Đường dẫn:</strong> /
            </span>
            <input
              aria-label="Slug"
              className={`${input} !py-1`}
              value={form.slug}
              disabled={!!post}
              title={post ? 'Không đổi được sau khi tạo bài' : undefined}
              onChange={(e) => set({ slug: e.target.value })}
            />
          </label>

          <div className="flex items-end justify-between gap-2">
            <FileButton label="Thêm ảnh" busy={upload.isPending} onFile={insertImage} />
            <div className="flex gap-3">
              {[
                { value: false, label: 'Soạn thảo' },
                { value: true, label: 'Xem trước' },
              ].map(({ value, label }) => (
                <button
                  key={label}
                  type="button"
                  aria-pressed={preview === value}
                  onClick={() => setPreview(value)}
                  className={preview === value ? `${link} font-semibold !text-fg` : link}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className={card}>
            {rendered ? (
              <div className="min-h-96 p-5">
                {/* renderMarkdown đã escape HTML thô, giống hệt trang công khai */}
                <div className="article" dangerouslySetInnerHTML={{ __html: rendered.sections.join('\n') }} />
              </div>
            ) : (
              <>
                <div role="toolbar" aria-label="Định dạng" className="flex flex-wrap border-b border-line bg-card p-1">
                  {tools.map(({ label, Icon, run }) => (
                    <button
                      key={label}
                      type="button"
                      title={label}
                      aria-label={label}
                      onClick={run}
                      className="grid size-11 place-items-center rounded hover:bg-bg lg:size-8"
                    >
                      <Icon aria-hidden="true" />
                    </button>
                  ))}
                </div>
                <textarea
                  ref={textareaRef}
                  aria-label="Nội dung Markdown"
                  rows={26}
                  className="block w-full bg-bg p-3 font-mono text-sm leading-relaxed outline-none"
                  value={form.content_md}
                  onChange={(e) => set({ content_md: e.target.value })}
                />
              </>
            )}
            <p className="border-t border-line px-3 py-1 text-xs text-muted">
              Số từ: {form.content_md.split(/\s+/).filter(Boolean).length}
            </p>
          </div>

          <Box title="Tóm tắt & SEO">
            <Field label="Mô tả ngắn (lede)" hint={`${form.lede.length}/160`}>
              <textarea className={input} rows={2} value={form.lede} onChange={(e) => set({ lede: e.target.value })} />
            </Field>
            <Field label="Meta description" hint={`${form.meta_description.length}/160`}>
              <textarea
                className={input}
                rows={2}
                value={form.meta_description}
                onChange={(e) => set({ meta_description: e.target.value })}
              />
            </Field>
          </Box>
        </div>

        <div className="space-y-4">
          <Box title="Đăng">
            <p>
              Trạng thái: <strong>{published ? 'Đã đăng' : 'Bản nháp'}</strong>
            </p>
            <Field label="Ngày đăng">
              <input
                type="datetime-local"
                className={input}
                value={form.created_at.replace(' ', 'T').slice(0, 16)}
                onChange={(e) => set({ created_at: e.target.value })}
              />
            </Field>
            <Field label="Tác giả">
              <input className={input} value={form.author} onChange={(e) => set({ author: e.target.value })} />
            </Field>
            <div className="flex flex-wrap justify-between gap-2 border-t border-line pt-3">
              <button type="button" className={ghost} disabled={save.isPending} onClick={() => submit('draft')}>
                {published ? 'Gỡ về nháp' : 'Lưu nháp'}
              </button>
              <button type="button" className={button} disabled={save.isPending} onClick={() => submit('published')}>
                {save.isPending ? 'Đang lưu…' : published ? 'Cập nhật' : 'Đăng bài'}
              </button>
            </div>
          </Box>
          <Box title="Chuyên mục">
            <input
              aria-label="Chuyên mục"
              placeholder="backend, ai, devops…"
              className={input}
              value={form.category}
              onChange={(e) => set({ category: e.target.value })}
            />
          </Box>
          <Box title="Thẻ">
            <input
              aria-label="Thẻ"
              className={input}
              value={tagText}
              onChange={(e) => {
                setTagText(e.target.value);
                setDirty(true);
              }}
            />
            <p className="text-xs text-muted">Cách nhau bằng dấu phẩy.</p>
          </Box>
          <Box title="Ảnh đại diện">
            {form.thumbnail && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={form.thumbnail} alt="Ảnh bìa hiện tại" className="w-full border border-line" />
            )}
            <input
              aria-label="Đường dẫn ảnh bìa"
              placeholder="/media/…"
              className={input}
              value={form.thumbnail}
              onChange={(e) => set({ thumbnail: e.target.value })}
            />
            <FileButton
              label="Tải ảnh đại diện"
              busy={upload.isPending}
              onFile={(file) => upload.mutate(file, { onSuccess: (url) => set({ thumbnail: url }) })}
            />
          </Box>
        </div>
      </div>
    </>
  );
}
