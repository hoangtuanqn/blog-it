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
function OrderReview({ plan, onClose, onConfirm }: { plan: Plan; onClose: () => void; onConfirm: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [agreed, setAgreed] = useState(false);
  useEffect(() => {
    if (ref.current && !ref.current.open) ref.current.showModal();
  }, []);
  const price = `${plan.price.toLocaleString('vi-VN')}đ`;
  const rows = [
    ['Dịch vụ', `Gói VIP luyện phỏng vấn ${plan.months} tháng`],
    ['Số lượng', '1'],
    ['Giá (đã gồm VAT)', price],
    ['Khuyến mãi', 'Không có'],
    ['Phí giao hàng, phí khác', '0đ'],
    ['Cung cấp', 'Dịch vụ số, bật trên tài khoản sau khi thanh toán, thường trong vài phút'],
    ['Thanh toán', 'Chuyển khoản ngân hàng hoặc quét VietQR'],
  ];
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby="order-review-title"
      className="m-auto max-h-[90vh] w-[min(92vw,30rem)] overflow-y-auto rounded-2xl border border-line bg-bg p-6 text-left text-fg shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-sm"
    >
      <h2 id="order-review-title" className="font-display text-lg font-bold">
        Xem lại đơn hàng
      </h2>
      <dl className="mt-3 divide-y divide-line text-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 py-2">
            <dt className="text-muted">{label}</dt>
            <dd className="text-right font-medium">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="flex justify-between border-t-2 border-line py-3 font-bold">
        <span>Tổng thanh toán</span>
        <span className="text-accent">{price}</span>
      </p>
      <label className="flex items-start gap-3 text-sm">
        <input
          type="checkbox"
          checked={agreed}
          onChange={(e) => setAgreed(e.target.checked)}
          className="mt-0.5 h-5 w-5 shrink-0 accent-[rgb(var(--accent))]"
        />
        <span>Tôi đã xem lại đơn và đồng ý với các điều khoản, chính sách bên dưới.</span>
      </label>
      <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1 pl-8 text-sm">
        {TERMS.map(([href, label]) => (
          <li key={href}>
            <Link href={href} target="_blank" className="text-accent underline">
              {label}
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-6 flex justify-end gap-3 text-sm">
        <button
          type="button"
          onClick={onClose}
          className="min-h-11 rounded-full border border-line px-5 font-medium text-muted transition hover:border-accent hover:text-fg"
        >
          Quay lại, đổi gói
        </button>
        <button
          type="button"
          disabled={!agreed}
          onClick={onConfirm}
          className="min-h-11 rounded-full bg-accent px-5 font-semibold text-onacc transition hover:opacity-90 disabled:opacity-50"
        >
          Đặt hàng
        </button>
      </div>
    </dialog>
  );
}

export function BuyButton({ plan, open, best }: { plan: Plan; open: boolean; best: boolean }) {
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
