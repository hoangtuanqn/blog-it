'use client';

import { useState } from 'react';
import { useUpdateProfile } from '@/hooks/useAccount';
import { toast } from '@/lib/toast';
import type { Me } from '@/lib/types';

export function ProfileForm({ me }: { me: Me }) {
  const [name, setName] = useState(me.name);
  const update = useUpdateProfile();
  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    update.mutate(name, {
      onSuccess: () => {
        toast('Đã cập nhật tên hiển thị');
        setTimeout(() => location.reload(), 600);
      },
      onError: (error) => toast(error.message),
    });
  }
  return (
    <section aria-label="Thông tin tài khoản">
      <h2 className="text-xl font-bold">Thông tin</h2>
      <form onSubmit={handleSubmit} className="mt-4 flex gap-4 items-start">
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
            disabled={update.isPending || update.isSuccess || !name.trim() || name.trim() === me.name}
            className="rounded-full bg-accent text-onacc font-semibold px-5 py-2 text-sm disabled:opacity-50"
          >
            Lưu
          </button>
        </div>
      </form>
    </section>
  );
}
