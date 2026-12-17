'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { savePost, uploadMedia } from '@/api-requests/admin';
import { AUTHOR } from '@/config/site';
import { useAdminAction } from '@/hooks/useAdmin';
import { renderMarkdown, slugify } from '@/lib/markdown';
import type { AdminPost, PostInput, PostStatus } from '@/lib/types';
import { button, card, ghost, input, PageTitle } from './ui';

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
  const textarea = useRef<HTMLTextAreaElement>(null);

  const set = (patch: Partial<PostInput>) => {
    setForm((current) => ({ ...current, ...patch }));
    setDirty(true);
  };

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
    upload.mutate(file, {
      onSuccess: (url) => {
        const at = textarea.current?.selectionStart ?? form.content_md.length;
        const image = `\n\n![Mô tả ảnh](${url})\n\n`;
        set({ content_md: form.content_md.slice(0, at) + image + form.content_md.slice(at) });
      },
    });
  }

  const fileInput = (label: string, onFile: (file: File) => void) => (
    <label className={`${ghost} cursor-pointer`}>
      {upload.isPending ? 'Đang tải…' : label}
      <input
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        className="sr-only"
        disabled={upload.isPending}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onFile(file);
          e.target.value = '';
        }}
      />
    </label>
  );

  const published = form.status === 'published';
  const rendered = preview ? renderMarkdown(form.content_md) : null;

  return (
    <>
      <PageTitle title={post ? 'Sửa bài' : 'Viết bài mới'}>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={ghost} disabled={save.isPending} onClick={() => submit('draft')}>
            {published ? 'Gỡ về nháp' : 'Lưu nháp'}
          </button>
          <button type="button" className={button} disabled={save.isPending} onClick={() => submit('published')}>
            {save.isPending ? 'Đang lưu…' : published ? 'Cập nhật' : 'Đăng bài'}
          </button>
        </div>
      </PageTitle>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="min-w-0 space-y-4">
          <Field label="Tiêu đề" hint={`${form.title.length} ký tự`}>
            <input
              className={input}
              value={form.title}
              onChange={(e) => {
                const title = e.target.value;
                // bài mới: slug đi theo tiêu đề cho tới khi người viết tự sửa slug
                const follow = !post && form.slug === slugify(form.title);
                set(follow ? { title, slug: slugify(title) } : { title });
              }}
            />
          </Field>
          <Field label="Slug" hint={post ? 'không đổi được sau khi tạo' : undefined}>
            <input
              className={input}
              value={form.slug}
              disabled={!!post}
              onChange={(e) => set({ slug: e.target.value })}
            />
          </Field>

          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className={ghost} aria-pressed={preview} onClick={() => setPreview(!preview)}>
              {preview ? 'Soạn thảo' : 'Xem trước'}
            </button>
            {!preview && fileInput('Chèn ảnh', insertImage)}
          </div>
          {rendered ? (
            <div className={`${card} p-5`}>
              {/* renderMarkdown đã escape HTML thô, giống hệt trang công khai */}
              <div className="article" dangerouslySetInnerHTML={{ __html: rendered.before + rendered.after }} />
            </div>
          ) : (
            <textarea
              ref={textarea}
              aria-label="Nội dung Markdown"
              rows={28}
              className={`${input} font-mono leading-relaxed`}
              value={form.content_md}
              onChange={(e) => set({ content_md: e.target.value })}
            />
          )}
        </div>

        <div className={`${card} h-fit space-y-4 p-4`}>
          <Field label="Chuyên mục" hint="backend, ai, devops…">
            <input className={input} value={form.category} onChange={(e) => set({ category: e.target.value })} />
          </Field>
          <Field label="Thẻ" hint="cách nhau bằng dấu phẩy">
            <input
              className={input}
              value={tagText}
              onChange={(e) => {
                setTagText(e.target.value);
                setDirty(true);
              }}
            />
          </Field>
          <Field label="Ảnh bìa">
            <input className={input} value={form.thumbnail} onChange={(e) => set({ thumbnail: e.target.value })} />
          </Field>
          {fileInput('Tải ảnh bìa', (file) => upload.mutate(file, { onSuccess: (url) => set({ thumbnail: url }) }))}
          {form.thumbnail && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={form.thumbnail} alt="Ảnh bìa hiện tại" className="w-full rounded-lg border border-line" />
          )}
          <Field label="Mô tả ngắn (lede)" hint={`${form.lede.length}/160`}>
            <textarea className={input} rows={3} value={form.lede} onChange={(e) => set({ lede: e.target.value })} />
          </Field>
          <Field label="Meta description" hint={`${form.meta_description.length}/160`}>
            <textarea
              className={input}
              rows={3}
              value={form.meta_description}
              onChange={(e) => set({ meta_description: e.target.value })}
            />
          </Field>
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
        </div>
      </div>
    </>
  );
}
