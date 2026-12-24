'use client';

import { useMutation, useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { createOrder, fetchVip } from '@/api-requests/interview';
import { useMe } from '@/hooks/useMe';
import { openLogin } from '@/lib/auth';

export const formatDate = (value: string) => new Date(value).toLocaleDateString('vi-VN');

type Plan = { id: string; months: number; price: number };

const TERMS = [
  ['/dieu-khoan', 'Điều khoản sử dụng'],
  ['/chinh-sach-bao-mat', 'Chính sách bảo mật'],
  ['/chinh-sach-thanh-toan', 'Chính sách thanh toán'],
  ['/dieu-kien-cung-cap-dich-vu', 'Điều kiện dịch vụ'],
  ['/hoan-tien-va-cham-dut-dich-vu', 'Chính sách hoàn tiền'],
  ['/giai-quyet-khieu-nai', 'Giải quyết khiếu nại'],
];

/** Luật TMĐT bắt người mua xem lại đơn và tự tích đồng ý trước khi đặt. */
function OrderReview({
  plan,
  freeDay,
  onClose,
  onConfirm,
}: {
  plan: Plan;
  freeDay: string | null;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [agreed, setAgreed] = useState(false);
  useEffect(() => {
    if (ref.current && !ref.current.open) ref.current.showModal();
  }, []);
  const price = `${plan.price.toLocaleString('vi-VN')}đ`;
  const rows = [
    ['Số lượng', '1'],
    ['Khuyến mãi', 'Không có'],
    ...(freeDay ? [['Thời hạn tính từ', `sau ngày ${freeDay}, VIP bật ngay`]] : []),
    ['Phí giao hàng, phí khác', '0đ'],
    ['Thanh toán', 'Chuyển khoản hoặc VietQR'],
  ];
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-labelledby="order-review-title"
      className="m-auto max-h-[92dvh] w-[min(94vw,27rem)] overflow-y-auto rounded-3xl border border-line bg-bg p-0 text-left text-fg shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm motion-safe:open:animate-[pop_.25s_ease-out]"
    >
      <header className="stage relative px-6 pt-4 pb-4 text-white">
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng"
          className="absolute top-2 right-2 grid h-11 w-11 place-items-center rounded-full text-white/80 transition hover:bg-white/10 hover:text-white"
        >
          ✕
        </button>
        <h2 id="order-review-title" className="text-sm font-semibold text-white/80">
          Xem lại đơn hàng
        </h2>
        <p className="mt-2 flex items-center gap-3 font-display font-bold">
          VIP {plan.months} tháng
          <button
            type="button"
            onClick={onClose}
            className="py-1 text-xs font-semibold text-white/80 underline hover:text-white"
          >
            Đổi gói
          </button>
        </p>
        <p className="font-display text-3xl font-extrabold text-sun">{price}</p>
        <p className="mt-1 text-xs text-white/70">
          Đã gồm VAT · Trả một lần · Dịch vụ số, bật VIP sau khi thanh toán, thường trong vài phút
        </p>
      </header>

      <div className="px-6 pt-3 pb-5">
        <dl className="space-y-1 text-sm">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4">
              <dt className="text-muted">{label}</dt>
              <dd className="text-right font-medium">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-2 flex items-baseline justify-between border-t border-dashed border-line pt-2 font-bold">
          <span>Tổng thanh toán</span>
          <span className="font-display text-xl text-accent">{price}</span>
        </p>

        <div
          className={`mt-3 rounded-2xl border p-3 text-sm transition ${agreed ? 'border-accent bg-accent/5' : 'border-line bg-card'}`}
        >
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-[rgb(var(--accent))]"
            />
            <span className="font-medium">Tôi đã xem lại đơn và đồng ý với các chính sách:</span>
          </label>
          <ul className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 pl-8 text-xs">
            {TERMS.map(([href, label]) => (
              <li key={href}>
                <Link href={href} target="_blank" className="text-muted underline transition hover:text-accent">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <button
          type="button"
          disabled={!agreed}
          onClick={onConfirm}
          className="mt-3 min-h-12 w-full rounded-xl bg-accent font-bold text-onacc transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Đặt hàng · {price}
        </button>
      </div>
    </dialog>
  );
}

export function BuyButton({
  plan,
  open,
  best,
  freeDay,
}: {
  plan: Plan;
  open: boolean;
  best: boolean;
  freeDay: string | null;
}) {
  const me = useMe();
  const router = useRouter();
  const [reviewing, setReviewing] = useState(false);
  const order = useMutation({
    mutationFn: () => createOrder(plan.id),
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
        onClick={() => (me ? setReviewing(true) : openLogin())}
        className={`min-h-12 w-full rounded-xl font-bold transition hover:opacity-90 disabled:border ${tone}`}
      >
        {!canBuy ? 'Thanh toán sắp mở' : order.isPending ? 'Đang tạo đơn...' : 'Mua gói này'}
      </button>
      {reviewing && (
        <OrderReview
          freeDay={freeDay}
          plan={plan}
          onClose={() => setReviewing(false)}
          onConfirm={() => {
            setReviewing(false);
            order.mutate();
          }}
        />
      )}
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
