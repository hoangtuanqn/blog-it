'use client';

import { useMutation, useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { createOrder, fetchVip } from '@/api-requests/interview';
import { useMe } from '@/hooks/useMe';
import { openLogin } from '@/lib/auth';

export const formatDate = (value: string) => new Date(value).toLocaleDateString('vi-VN');

export function BuyButton({ plan, open, best }: { plan: string; open: boolean; best: boolean }) {
  const me = useMe();
  const router = useRouter();
  const order = useMutation({
    mutationFn: () => createOrder(plan),
    onSuccess: (code) => router.push(`/phong-van/thanh-toan/${code}`),
  });
  // admin mua thử được cả khi chưa mở bán; máy chủ tự kiểm tra lại quyền này
  const canBuy = open || Boolean(me?.isAdmin);
  const tone = best
    ? 'bg-sun text-onsun disabled:border-white/25 disabled:bg-transparent disabled:text-white/70'
    : 'bg-accent text-onacc disabled:border-line disabled:bg-card disabled:text-muted';
  return (
    <div className="mt-auto">
      <button
        type="button"
        // chưa biết đã đăng nhập chưa thì chờ, tránh mở nhầm popup đăng nhập
        disabled={!canBuy || me === undefined || order.isPending}
        onClick={() => (me ? order.mutate() : openLogin())}
        className={`min-h-12 w-full rounded-xl font-bold transition hover:opacity-90 disabled:border ${tone}`}
      >
        {!canBuy ? 'Thanh toán sắp mở' : order.isPending ? 'Đang tạo đơn...' : 'Mua gói này'}
      </button>
      {order.isError && (
        <p role="alert" className="mt-2 text-sm text-rose-700 dark:text-rose-400">
          {order.error.message}
        </p>
      )}
    </div>
  );
}

/** Người còn hạn cần biết mua thêm thì không mất số ngày đang có. */
export function VipNotice() {
  const me = useMe();
  const { data: until } = useQuery({ queryKey: ['interview-vip'], queryFn: fetchVip, enabled: Boolean(me) });
  if (!until) return null;
  return (
    <p className="mt-5 inline-block rounded-full bg-sun px-5 py-2 text-sm font-semibold text-onsun">
      Bạn đang là VIP đến {formatDate(until)}. Mua thêm sẽ được cộng dồn.
    </p>
  );
}
