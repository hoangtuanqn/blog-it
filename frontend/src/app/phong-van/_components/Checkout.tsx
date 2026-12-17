'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useState } from 'react';
import { fetchOrder } from '@/api-requests/interview';
import { useMe } from '@/hooks/useMe';
import { openLogin } from '@/lib/auth';
import { formatDate } from './Buy';
import { CheckIcon } from './ui';

const POLL_MS = 3000;
const button = 'inline-flex min-h-11 items-center justify-center rounded-xl bg-accent px-6 font-bold text-onacc';

function Row({ label, value, copy }: { label: string; value: string; copy?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex min-h-14 items-center justify-between gap-3 border-b border-line last:border-0">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="flex items-center gap-2 text-right font-semibold">
        {value}
        {copy && (
          <button
            type="button"
            onClick={() => navigator.clipboard.writeText(copy).then(() => setCopied(true))}
            aria-label={`Sao chép ${label.toLowerCase()}`}
            className="min-h-11 rounded-lg px-2 text-sm font-semibold text-accent"
          >
            {copied ? 'Đã chép' : 'Sao chép'}
          </button>
        )}
      </dd>
    </div>
  );
}

export function Checkout({ code }: { code: string }) {
  const me = useMe();
  const { data: order, error } = useQuery({
    queryKey: ['interview-order', code],
    queryFn: () => fetchOrder(code),
    enabled: Boolean(me),
    refetchInterval: (query) => (query.state.data?.status === 'paid' ? false : POLL_MS),
  });

  if (me === null) {
    return (
      <div className="py-16 text-center">
        <p className="mb-5 text-muted">Đăng nhập bằng tài khoản đã tạo đơn để xem mã thanh toán.</p>
        <button type="button" onClick={openLogin} className={button}>
          Đăng nhập
        </button>
      </div>
    );
  }
  if (!order) {
    return (
      <div className="py-16 text-center text-muted" role="status">
        <p>{error ? error.message : 'Đang tải đơn hàng...'}</p>
        {error && (
          <Link href="/phong-van/bang-gia" className="mt-5 inline-block text-accent underline">
            Về bảng giá
          </Link>
        )}
      </div>
    );
  }
  if (order.status === 'paid') {
    return (
      <div className="py-16 text-center" role="status">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-500 text-white">
          <CheckIcon />
        </span>
        <h1 className="mt-5 font-display text-2xl font-extrabold">VIP đã được bật</h1>
        {order.expiresAt && <p className="mt-2 text-muted">Dùng đến {formatDate(order.expiresAt)}.</p>}
        <Link href="/phong-van" className={`mt-6 ${button}`}>
          Vào luyện ngay
        </Link>
      </div>
    );
  }
  return (
    <>
      <h1 className="font-display text-2xl font-extrabold">Thanh toán VIP {order.months} tháng</h1>
      <p className="mt-2 text-muted">Quét mã bằng app ngân hàng. Trang này tự cập nhật khi tiền vào.</p>
      <div className="mt-6 grid items-start gap-6 md:grid-cols-[16rem_1fr]">
        {/* ảnh do SePay dựng theo từng đơn, next/image không tối ưu thêm được gì */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={order.qr}
          alt={`Mã VietQR chuyển ${order.amount.toLocaleString('vi-VN')}đ, nội dung ${order.code}`}
          width={256}
          height={256}
          className="mx-auto w-64 rounded-2xl border border-line bg-white p-2"
        />
        <dl className="rounded-2xl border border-line px-4">
          <Row label="Ngân hàng" value={order.bank} />
          <Row label="Chủ tài khoản" value={order.holder} />
          <Row label="Số tài khoản" value={order.account} copy={order.account} />
          <Row label="Số tiền" value={`${order.amount.toLocaleString('vi-VN')}đ`} copy={String(order.amount)} />
          <Row label="Nội dung" value={order.code} copy={order.code} />
        </dl>
      </div>
      <p className="mt-5 flex items-center gap-2 text-sm font-semibold" role="status">
        <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-sun" />
        Đang chờ chuyển khoản
      </p>
      <p className="mt-2 text-sm text-muted">
        Giữ nguyên số tiền và nội dung. Nếu chuyển xong vài phút mà chưa thấy bật, hãy{' '}
        <Link href="/about" className="text-accent underline">
          liên hệ mình
        </Link>{' '}
        kèm mã đơn.
      </p>
    </>
  );
}
