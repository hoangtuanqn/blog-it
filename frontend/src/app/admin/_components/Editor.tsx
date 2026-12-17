'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { bulkContent, saveContent, type ContentKind } from '@/api-requests/admin';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { ADMIN_OPTIONS_SIZE, API_ROUTES } from '@/config/constants';
import { AUTHOR } from '@/config/site';
import { useAdminAction, useAdminData } from '@/hooks/useAdmin';
import { useTextareaFormatting } from '@/hooks/useTextareaFormatting';
import { categoryLabel } from '@/lib/format';
import { renderMarkdown, slugify } from '@/lib/markdown';
import { toast } from '@/lib/toast';
import type { AdminPost, NameCount, Paged, PostInput, PostStatus } from '@/lib/types';
import { MediaPicker } from './MediaLibrary';
import { StatusBadge, Box, button, card, danger, ghost, Icon, input, link, Notice, PageTitle } from './ui';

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

const TEXT = {
  post: { noun: 'bài viết', Noun: 'Bài viết', add: 'Viết bài mới', heading: 'Thêm bài viết mới' },
  page: { noun: 'trang', Noun: 'Trang', add: 'Thêm trang mới', heading: 'Thêm trang mới' },
};

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block font-semibold">
      {label}
      {hint && <span className="ml-2 font-normal text-muted">{hint}</span>}
      <span className="mt-1 block font-normal">{children}</span>
    </label>
  );
}

function Categories({ value, onChange }: { value: string; onChange: (category: string) => void }) {
  const categories = useAdminData<Paged<NameCount>>(API_ROUTES.admin.categories, { perPage: ADMIN_OPTIONS_SIZE });
  const [draft, setDraft] = useState('');
  const names = [...new Set([...(categories.data?.items.map((item) => item.name) ?? []), value])]
    .filter(Boolean)
    .sort();
  const add = () => {
    if (draft.trim()) onChange(draft.trim().toLowerCase());
    setDraft('');
  };

  return (
    <>
      {names.map((name) => (
        <label key={name} className="flex items-center gap-2">
          <input type="radio" name="category" checked={value === name} onChange={() => onChange(name)} />
          {categoryLabel(name)}
        </label>
      ))}
      <div className="flex gap-2">
        <input
          className={input}
          aria-label="Tên chuyên mục mới"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={add}
          onKeyDown={(e) => {
            if (e.key === 'Enter') add();
          }}
        />
        <button type="button" className={ghost} onClick={add}>
          Thêm
        </button>
      </div>
    </>
  );
}

function Tags({ value, onChange }: { value: string[]; onChange: (tags: string[]) => void }) {
  const [draft, setDraft] = useState('');
  const known = useAdminData<Paged<NameCount>>(API_ROUTES.admin.tags, { perPage: ADMIN_OPTIONS_SIZE });
  const add = () => {
    const names = draft.split(',').map((name) => name.trim().toLowerCase().replace(/\s+/g, '-'));
    onChange([...new Set([...value, ...names.filter(Boolean)])]);
    setDraft('');
  };

  return (
    <>
      <div className="flex gap-2">
        <input
          className={input}
          aria-label="Thêm thẻ"
          list="known-tags"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={add}
          onKeyDown={(e) => {
            if (e.key === 'Enter') add();
          }}
        />
        <button type="button" className={ghost} onClick={add}>
          Thêm
        </button>
      </div>
      <datalist id="known-tags">
        {known.data?.items.map((tag) => (
          <option key={tag.name} value={tag.name} />
        ))}
      </datalist>
      <p className="text-xs text-muted">Phân cách các thẻ bằng dấu phẩy.</p>
      <div>
        {value.map((tag) => (
          <span key={tag} className="token">
            <button type="button" aria-label={`Bỏ thẻ ${tag}`} onClick={() => onChange(value.filter((t) => t !== tag))}>
              ×
            </button>
            {tag}
          </span>
        ))}
      </div>
    </>
  );
}

export function Editor({ kind, post }: { kind: ContentKind; post?: AdminPost }) {
  const router = useRouter();
  const base = `/admin/${kind}s`;
  const { noun, Noun, add, heading } = TEXT[kind];
  const [form, setForm] = useState<PostInput>(post ? { ...EMPTY, ...post } : EMPTY);
  const [dirty, setDirty] = useState(false);
  const [preview, setPreview] = useState(false);
  const [picking, setPicking] = useState<'thumbnail' | 'content' | null>(null);
  const [notice, setNotice] = useState<{ text: string; error?: boolean } | null>(null);
  const version = useRef(0);
  const save = useAdminAction(saveContent, '');
  const bulk = useAdminAction(bulkContent, 'Đã chuyển vào Thùng rác');
  const published = form.status === 'published';
  // tạo mới xong thì trình soạn được nạp lại từ server: khóa gõ để không mất chữ
  const creating = !post && save.isPending;

  const set = (patch: Partial<PostInput>) => {
    version.current += 1;
    setForm((current) => ({ ...current, ...patch }));
    setDirty(true);
  };

  const { textareaRef, wrapSelection, insertAtCursor, prefixLine } = useTextareaFormatting({
    value: form.content_md,
    onChange: (content_md) => set({ content_md }),
  });

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener('beforeunload', warn);
    return () => removeEventListener('beforeunload', warn);
  }, [dirty]);

  function submit(status: PostStatus) {
    const required = {
      'tiêu đề': form.title,
      'nội dung': form.content_md,
      ...(kind === 'post' && { 'chuyên mục': form.category, 'ảnh đại diện': form.thumbnail }),
    };
    const missing = Object.entries(required)
      .filter(([, value]) => !value)
      .map(([name]) => name);
    if (status === 'published' && missing.length) {
      return setNotice({ text: `Chưa đăng được, còn thiếu: ${missing.join(', ')}.`, error: true });
    }
    const sent = version.current;
    let message = 'Đã lưu bản nháp.';
    if (status === 'published') message = published ? `${Noun} đã được cập nhật.` : `${Noun} đã được đăng.`;
    save.mutate(
      { ...form, status, kind, id: post?.id },
      {
        onSuccess: ({ id }) => {
          // gõ tiếp trong lúc đang lưu thì vẫn còn thay đổi chưa lưu
          if (version.current === sent) setDirty(false);
          setForm((current) => ({ ...current, status }));
          if (post) return setNotice({ text: message });
          // mục mới chuyển sang đường dẫn sửa nên thông báo trong trang sẽ mất
          toast(message);
          router.replace(`${base}/${id}`);
        },
      },
    );
  }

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
    <div
      onKeyDown={(e) => {
        if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 's') return;
        e.preventDefault();
        if (!save.isPending) submit(form.status);
      }}
    >
      <PageTitle title={post ? `Chỉnh sửa ${noun}` : heading}>
        {post && (
          <Link href={`${base}/new`} className={`${ghost} page-title-action`}>
            {add}
          </Link>
        )}
      </PageTitle>
      {notice && (
        <Notice error={notice.error} onClose={() => setNotice(null)}>
          {notice.text}
          {!notice.error && published && (
            <Link href={`/${form.slug}`} className={link}>
              Xem {noun}
            </Link>
          )}
        </Notice>
      )}

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_17.5rem]">
        <div className="min-w-0 space-y-3">
          <input
            aria-label="Tiêu đề"
            placeholder="Thêm tiêu đề"
            className={`${input} !py-2 !text-xl`}
            readOnly={creating}
            value={form.title}
            onChange={(e) => {
              const title = e.target.value;
              // mục mới: đường dẫn đi theo tiêu đề cho tới khi người viết tự sửa
              const follow = !post && form.slug === slugify(form.title);
              set(follow ? { title, slug: slugify(title) } : { title });
            }}
          />
          <label className="flex items-center gap-2 text-muted">
            <span className="shrink-0">
              <strong>Đường dẫn tĩnh:</strong> /
            </span>
            <input
              aria-label="Đường dẫn"
              className={input}
              value={form.slug}
              disabled={!!post}
              title={post ? 'Không đổi được sau khi tạo' : undefined}
              onChange={(e) => set({ slug: e.target.value })}
            />
          </label>

          <div>
            <div className="editor-toolbar">
              <div className="pb-1.5">
                <button type="button" className={ghost} onClick={() => setPicking('content')}>
                  <Icon name="admin-media" /> Thêm Media
                </button>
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
              {preview ? (
                <div className="min-h-96 p-5">
                  {/* renderMarkdown đã escape HTML thô, giống hệt trang công khai */}
                  <div
                    className="article"
                    dangerouslySetInnerHTML={{ __html: renderMarkdown(form.content_md).sections.join('\n') }}
                  />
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
                    rows={24}
                    className="block w-full bg-white p-3 font-mono text-[13px] leading-relaxed outline-none"
                    readOnly={creating}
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

          <Box title={kind === 'post' ? 'Tóm tắt & SEO' : 'SEO'}>
            {kind === 'post' && (
              <Field label="Tóm tắt" hint={`${form.lede.length}/160`}>
                <textarea
                  className={input}
                  rows={2}
                  value={form.lede}
                  onChange={(e) => set({ lede: e.target.value })}
                />
              </Field>
            )}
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
            <div className="flex justify-between gap-2">
              {published ? (
                <ConfirmButton
                  label="Chuyển về nháp"
                  title="Gỡ về nháp"
                  question={`Người đọc sẽ không mở được ${noun} này cho tới khi bạn đăng lại.`}
                  confirmLabel="Chuyển về nháp"
                  className={ghost}
                  onConfirm={() => submit('draft')}
                />
              ) : (
                <button type="button" className={ghost} disabled={save.isPending} onClick={() => submit('draft')}>
                  Lưu bản nháp
                </button>
              )}
              {published && (
                <Link href={`/${form.slug}`} className={ghost}>
                  Xem {noun}
                </Link>
              )}
            </div>
            <p className="misc-row">
              <Icon name="post-status" /> Trạng thái:{' '}
              <StatusBadge tone={published ? 'ok' : 'wait'}>{published ? 'Đã đăng' : 'Bản nháp'}</StatusBadge>
            </p>
            <p className="misc-row">
              <Icon name="visibility" /> Hiển thị: <strong>{published ? 'Công khai' : 'Riêng tư'}</strong>
            </p>
            {kind === 'post' && (
              <>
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
              </>
            )}
            <div className="major-publishing-actions">
              {post ? (
                <ConfirmButton
                  label="Bỏ vào thùng rác"
                  title="Bỏ vào thùng rác"
                  question={`${published ? 'Bản đang công khai sẽ bị ẩn. ' : ''}Bạn khôi phục lại được từ Thùng rác.`}
                  confirmLabel="Bỏ vào thùng rác"
                  className={danger}
                  onConfirm={() =>
                    bulk.mutate(
                      { kind, ids: [post.id], action: 'trash' },
                      {
                        onSuccess: () => {
                          setDirty(false);
                          router.replace(base);
                        },
                      },
                    )
                  }
                />
              ) : (
                <span />
              )}
              <button type="button" className={button} disabled={save.isPending} onClick={() => submit('published')}>
                {save.isPending ? 'Đang lưu…' : published ? 'Cập nhật' : 'Đăng'}
              </button>
            </div>
          </Box>

          {kind === 'post' && (
            <>
              <Box title="Chuyên mục">
                <Categories value={form.category} onChange={(category) => set({ category })} />
              </Box>
              <Box title="Thẻ">
                <Tags value={form.tags} onChange={(tags) => set({ tags })} />
              </Box>
              <Box title="Ảnh đại diện">
                {form.thumbnail ? (
                  <>
                    <button type="button" className="block w-full" onClick={() => setPicking('thumbnail')}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={form.thumbnail} alt="Ảnh đại diện hiện tại" className="w-full border border-line" />
                    </button>
                    <button type="button" className={danger} onClick={() => set({ thumbnail: '' })}>
                      Xóa ảnh đại diện
                    </button>
                  </>
                ) : (
                  <button type="button" className={link} onClick={() => setPicking('thumbnail')}>
                    Đặt ảnh đại diện
                  </button>
                )}
              </Box>
            </>
          )}
        </div>
      </div>

      {picking && (
        <MediaPicker
          title={picking === 'thumbnail' ? 'Ảnh đại diện' : 'Thêm Media'}
          pickLabel={picking === 'thumbnail' ? 'Đặt ảnh đại diện' : 'Chèn vào bài'}
          folder={form.slug || 'chung'}
          onClose={() => setPicking(null)}
          onPick={(url) => {
            if (picking === 'thumbnail') set({ thumbnail: url });
            else insertAtCursor(`\n\n![Mô tả ảnh](${url})\n\n`);
            setPicking(null);
          }}
        />
      )}
    </div>
  );
}
