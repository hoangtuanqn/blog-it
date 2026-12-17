'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { Gate } from '@/components/ui/Gate';
import { useHistory, useMyComments, useUpdateProfile } from '@/hooks/useAccount';
import { useDeleteComment } from '@/hooks/useComments';
import { handleCopyClick, renderComment } from '@/lib/commentMarkdown';
import { toast } from '@/lib/toast';
import type { Me } from '@/lib/types';
import { NotifySettings } from './NotifySettings';

const day = (s: string) => s.slice(0, 10).split('-').reverse().join('/');

function Profile({ me }: { me: Me }) {
  const [name, setName] = useState(me.name);
  const update = useUpdateProfile();
  const busy = update.isPending;
  function save(e: React.FormEvent) {
    e.preventDefault();
    update.mutate(name, {
      onSuccess: () => {
        toast('Đã cập nhật tên hiển thị');
        setTimeout(() => location.reload(), 600);
      },
      onError: (err) => toast(err.message),
    });
  }
  return (
    <section aria-label="Thông tin tài khoản">
      <h2 className="text-xl font-bold">Thông tin</h2>
      <form onSubmit={save} className="mt-4 flex gap-4 items-start">
        {me.picture ? (
          <img src={me.picture} alt="" referrerPolicy="no-referrer" className="w-14 h-14 rounded-full shrink-0" />
        ) : (
          <span className="w-14 h-14 rounded-full bg-card shrink-0" />
        )}
        <div className="flex-1 space-y-3">
          <label className="block text-sm">
            <span className="text-muted">Tên hiển thị (hiện công khai khi bình luận)</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={60}
              required
              className="mt-1 w-full rounded-xl border border-line bg-card px-4 py-2.5 text-sm outline-none focus:border-accent"
            />
          </label>
          <p className="text-xs text-muted">
            Email: {me.email} (không hiển thị công khai). Email và ảnh đại diện lấy từ tài khoản Google, đổi ở Google.
          </p>
          <button
            type="submit"
            disabled={busy || update.isSuccess || !name.trim() || name.trim() === me.name}
            className="rounded-full bg-accent text-onacc font-semibold px-5 py-2 text-sm disabled:opacity-50"
          >
            Lưu
          </button>
        </div>
      </form>
    </section>
  );
}

function Activity() {
  const { data: comments } = useMyComments();
  const { data: reads } = useHistory();
  const deleteComment = useDeleteComment();
  const remove = (id: number) =>
    deleteComment.mutate(id, { onSuccess: () => toast('Đã xóa bình luận'), onError: (e) => toast(e.message) });

  return (
    <>
      <section aria-label="Bình luận của tôi" className="mt-12">
        <h2 className="text-xl font-bold">Bình luận của tôi{comments?.length ? ` (${comments.length})` : ''}</h2>
        {comments?.length === 0 && <p className="mt-3 text-sm text-muted">Bạn chưa bình luận bài nào.</p>}
        <ul className="mt-2 divide-y divide-line">
          {comments?.map((c) => (
            <li key={c.id} className="py-3 text-sm">
              <div
                className="cmt"
                onClick={handleCopyClick}
                dangerouslySetInnerHTML={{ __html: renderComment(c.body) }}
              />
              <p className="mt-1 text-xs text-muted">
                {day(c.createdAt)} ·{' '}
                <Link href={`/${c.slug}#binh-luan`} className="hover:text-accent">
                  {c.title}
                </Link>
                {c.status === 'hidden' && (
                  <span className="ml-2 rounded bg-line px-1.5 py-0.5">Đã bị ẩn bởi quản trị viên</span>
                )}
                <span className="ml-3">
                  <ConfirmButton
                    label="Xóa"
                    title="Xóa bình luận"
                    question="Bình luận sẽ bị xóa vĩnh viễn, không thể khôi phục."
                    onConfirm={() => remove(c.id)}
                  />
                </span>
              </p>
            </li>
          ))}
        </ul>
      </section>
      <section aria-label="Bài đã đọc gần đây" className="mt-12">
        <h2 className="text-xl font-bold">Bài đã đọc gần đây</h2>
        {reads?.length === 0 && (
          <p className="mt-3 text-sm text-muted">Chưa có lịch sử. Bài bạn mở khi đã đăng nhập sẽ hiện ở đây.</p>
        )}
        <ul className="mt-2 divide-y divide-line">
          {reads?.map((r) => (
            <li key={r.slug} className="py-3 text-sm">
              <Link href={`/${r.slug}`} className="font-medium hover:text-accent">
                {r.title}
              </Link>
              <span className="ml-2 text-xs text-muted">
                {day(r.lastReadAt)} · {r.readCount} lần đọc
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-muted">
          Lịch sử này dùng để gợi ý bài ở mục{' '}
          <Link href="/danh-cho-ban" className="text-accent hover:underline">
            Dành cho bạn
          </Link>
          .
        </p>
      </section>
    </>
  );
}

export function AccountView() {
  return (
    <Gate>
      {(me) => (
        <>
          <Profile me={me} />
          <NotifySettings />
          <Activity />
        </>
      )}
    </Gate>
  );
}
