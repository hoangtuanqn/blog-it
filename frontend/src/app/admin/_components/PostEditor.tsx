'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { adminDelete, savePost, uploadMedia } from '@/api-requests/admin';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { API_ROUTES } from '@/config/constants';
import { AUTHOR } from '@/config/site';
import { useAdminAction } from '@/hooks/useAdmin';
import { useTextareaFormatting } from '@/hooks/useTextareaFormatting';
import { renderMarkdown, slugify } from '@/lib/markdown';
import type { AdminPost, PostInput, PostStatus } from '@/lib/types';
import { Box, button, card, danger, FileButton, ghost, Icon, input, PageTitle } from './ui';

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
  const remove = useAdminAction(adminDelete, 'Đã xóa bài');
  const [notice, setNotice] = useState('');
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
          setNotice(status === 'published' ? 'Bài viết đã được xuất bản.' : 'Đã cập nhật bản nháp.');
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
    { label: 'In đậm', icon: 'editor-bold', run: () => wrapSelection('**', '**', 'chữ đậm') },
    { label: 'In nghiêng', icon: 'editor-italic', run: () => wrapSelection('*', '*', 'chữ nghiêng') },
    { label: 'Tiêu đề mục', icon: 'heading', run: () => prefixLine('## ') },
    { label: 'Liên kết', icon: 'admin-links', run: () => wrapSelection('[', '](https://)', 'chữ liên kết') },
    { label: 'Trích dẫn', icon: 'editor-quote', run: () => prefixLine('> ') },
    { label: 'Khối code', icon: 'editor-code', run: () => wrapSelection('\n```\n', '\n```\n', 'code') },
    { label: 'Danh sách', icon: 'editor-ul', run: () => prefixLine('- ') },
  ];

  return (
    <>
      <PageTitle title={post ? 'Chỉnh sửa bài viết' : 'Thêm bài viết mới'}>
        {post && (
          <Link href="/admin/posts/new" className={`${ghost} page-title-action`}>
            Viết bài mới
          </Link>
        )}
      </PageTitle>
      {notice && (
        <p role="status" className="notice">
          {notice}{' '}
          {published && (
            <Link href={`/${form.slug}`} className="button-link">
              Xem bài viết
            </Link>
          )}
        </p>
      )}

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_17.5rem]">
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

          <div>
            <div className="editor-toolbar">
              <div className="pb-1.5">
                <FileButton label="Thêm Media" busy={upload.isPending} onFile={insertImage} />
              </div>
              <div className="editor-tabs">
                <button type="button" aria-pressed={!preview} onClick={() => setPreview(false)}>
                  Văn bản
                </button>
                <button type="button" aria-pressed={preview} onClick={() => setPreview(true)}>
                  Xem trước
                </button>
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
                  <div role="toolbar" aria-label="Định dạng" className="quicktags-toolbar">
                    {tools.map(({ label, icon, run }) => (
                      <button key={label} type="button" title={label} aria-label={label} onClick={run}>
                        <Icon name={icon} />
                      </button>
                    ))}
                  </div>
                  <textarea
                    ref={textareaRef}
                    aria-label="Nội dung Markdown"
                    rows={26}
                    className="block w-full bg-white p-3 font-mono text-[13px] leading-relaxed outline-none"
                    value={form.content_md}
                    onChange={(e) => set({ content_md: e.target.value })}
                  />
                </>
              )}
              <p className="border-t border-line bg-[#f6f7f7] px-3 py-1.5 text-xs">
                Số từ: {form.content_md.split(/\s+/).filter(Boolean).length}
              </p>
            </div>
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
          <Box title="Xuất bản">
            <div className="flex justify-between gap-2">
              {published ? (
                <ConfirmButton
                  label="Gỡ về nháp"
                  title="Gỡ bài về nháp"
                  question="Người đọc sẽ không mở được bài này nữa cho tới khi bạn xuất bản lại."
                  confirmLabel="Gỡ về nháp"
                  className={ghost}
                  onConfirm={() => submit('draft')}
                />
              ) : (
                <button type="button" className={ghost} disabled={save.isPending} onClick={() => submit('draft')}>
                  Lưu nháp
                </button>
              )}
              {published && (
                <Link href={`/${form.slug}`} className={ghost}>
                  Xem bài viết
                </Link>
              )}
            </div>
            <p className="misc-row">
              <Icon name="post-status" /> Trạng thái: <strong>{published ? 'Đã xuất bản' : 'Bản nháp'}</strong>
            </p>
            <p className="misc-row">
              <Icon name="visibility" /> Hiển thị: <strong>{published ? 'Công khai' : 'Riêng tư'}</strong>
            </p>
            <label className="misc-row">
              <Icon name="calendar-alt" />
              <input
                type="datetime-local"
                aria-label="Ngày đăng"
                className={input}
                value={form.created_at.replace(' ', 'T').slice(0, 16)}
                onChange={(e) => set({ created_at: e.target.value })}
              />
            </label>
            <label className="misc-row">
              <Icon name="admin-users" />
              <input
                aria-label="Tác giả"
                className={input}
                value={form.author}
                onChange={(e) => set({ author: e.target.value })}
              />
            </label>
            <div className="major-publishing-actions">
              {post ? (
                <ConfirmButton
                  label="Xóa vĩnh viễn"
                  title="Xóa bài viết"
                  question="Bài viết cùng bình luận, lượt lưu và lịch sử đọc sẽ bị xóa vĩnh viễn."
                  className={danger}
                  onConfirm={() =>
                    remove.mutate(API_ROUTES.admin.post(post.id), {
                      onSuccess: () => {
                        setDirty(false);
                        router.replace('/admin/posts');
                      },
                    })
                  }
                />
              ) : (
                <span />
              )}
              <button type="button" className={button} disabled={save.isPending} onClick={() => submit('published')}>
                {save.isPending ? 'Đang lưu…' : published ? 'Cập nhật' : 'Xuất bản'}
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
