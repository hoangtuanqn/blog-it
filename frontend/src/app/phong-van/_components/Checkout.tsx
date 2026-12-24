'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { fetchOrder } from '@/api-requests/interview';
import { QUERY_KEYS } from '@/config/constants';
import { useMe } from '@/hooks/useMe';
import { openLogin } from '@/lib/auth';
import type { Order } from '@/lib/interview';
import { BuyButton, formatDate } from './Buy';
import { CheckIcon, CopyIcon } from './ui';

const POLL_MS = 3000;
// hết hạn vẫn hỏi lại thưa hơn, phòng tiền về trễ
const LATE_POLL_MS = 15_000;
const button = 'inline-flex min-h-11 items-center justify-center rounded-xl bg-accent px-6 font-bold text-onacc';

function Row({ label, value, copy, mark }: { label: string; value: string; copy?: string; mark?: boolean }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);
  return (
    <div
      className={`flex min-h-16 items-center justify-between gap-3 border-b border-line last:border-0 ${mark ? '-mx-3 rounded-xl bg-sun/15 px-3' : ''}`}
    >
      <div className="min-w-0 py-2">
        <dt className="text-xs text-muted">{label}</dt>
        <dd className={`font-bold break-words ${mark ? 'font-mono text-lg' : ''}`}>{value}</dd>
      </div>
      {copy && (
        <button
          type="button"
          onClick={() => navigator.clipboard.writeText(copy).then(() => setCopied(true))}
          aria-label={copied ? `Đã chép ${label.toLowerCase()}` : `Sao chép ${label.toLowerCase()}`}
          title="Sao chép"
          className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border transition hover:border-accent ${copied ? 'border-emerald-500 text-emerald-700 dark:text-emerald-400' : 'border-line text-accent'}`}
        >
          {copied ? <CheckIcon /> : <CopyIcon />}
        </button>
      )}
    </div>
  );
}

/** Số giây còn lại, đếm theo mốc máy chủ trả về nên không phụ thuộc đồng hồ của người dùng. */
function useCountdown(secondsLeft: number | undefined, fetchedAt: number) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const passed = Math.max(Math.floor((now - fetchedAt) / 1000), 0);
  return Math.max((secondsLeft ?? 0) - passed, 0);
}

const two = (value: number) => String(value).padStart(2, '0');

const STEPS = ['Chọn gói', 'Chuyển khoản', 'Kích hoạt VIP'];

function Stepper({ current }: { current: number }) {
  return (
    <ol className="mx-auto mt-5 flex max-w-md items-start" aria-label="Tiến trình thanh toán">
      {STEPS.map((step, i) => (
        <li key={step} aria-current={i === current ? 'step' : undefined} className="relative flex-1 text-center">
          {i > 0 && (
            <span
              className={`absolute top-4 right-1/2 h-0.5 w-full ${i <= current ? 'bg-sun' : 'bg-white/20'}`}
              aria-hidden="true"
            />
          )}
          <span
            className={`relative z-10 mx-auto grid h-8 w-8 place-items-center rounded-full text-sm font-bold ${i <= current ? 'bg-sun text-onsun' : 'border-2 border-white/30 bg-[rgb(var(--stage))] text-white/70'}`}
          >
            {i < current ? <CheckIcon /> : i + 1}
          </span>
          <span className={`mt-1.5 block text-xs ${i === current ? 'font-bold' : 'text-white/70'}`}>{step}</span>
        </li>
      ))}
    </ol>
  );
}

function Countdown({ seconds }: { seconds: number }) {
  const box = 'rounded-md bg-fg px-2 py-1 font-mono text-lg font-bold text-bg tabular-nums';
  return (
    <span role="timer" className="inline-flex items-center gap-1">
      <span className={box}>{two(Math.floor(seconds / 60))}</span>
      <span className="font-bold">:</span>
      <span className={box}>{two(seconds % 60)}</span>
    </span>
  );
}

const corner = 'absolute h-7 w-7 border-accent';

const shell = 'mx-auto max-w-4xl px-4';

/** Một dòng trên biên nhận. */
function Line({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-2.5">
      <dt className="text-sm whitespace-nowrap text-muted">{label}</dt>
      <dd className="text-right font-semibold break-words">{value}</dd>
    </div>
  );
}

const UNLOCKED = [
  'Đáp án mẫu của mọi câu hỏi',
  'Ý chính, câu hỏi nối tiếp và lỗi thường gặp',
  'Xem không giới hạn mỗi ngày',
];

// vị trí và màu cố định để máy chủ và trình duyệt vẽ giống nhau
const CONFETTI = [
  ['8%', '18%', 'bg-sun', '-18deg'],
  ['4%', '46%', 'bg-emerald-400', '32deg'],
  ['27%', '12%', 'bg-white/70', '12deg'],
  ['72%', '14%', 'bg-emerald-400', '-35deg'],
  ['94%', '44%', 'bg-sun', '24deg'],
  ['91%', '22%', 'bg-white/70', '-8deg'],
];

function Success({ order }: { order: Order }) {
  const expires = order.expiresAt ? formatDate(order.expiresAt) : '';
  const queryClient = useQueryClient();
  // tải lại hồ sơ để avatar trên header có khung VIP ngay, không chờ người dùng F5
  useEffect(() => {
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.me });
  }, [queryClient]);
  return (
    <>
      <header className="stage relative overflow-hidden pt-8 pb-16 text-white" role="status">
        {CONFETTI.map(([left, top, color, turn]) => (
          <span
            key={left}
            className={`absolute h-3 w-1.5 rounded-sm ${color}`}
            style={{ left, top, rotate: turn }}
            aria-hidden="true"
          />
        ))}
        <div className={`${shell} relative text-center`}>
          <h1 className="font-display text-2xl font-extrabold">Thanh toán thành công</h1>
          <Stepper current={3} />
        </div>
      </header>

      <div className="relative mx-auto -mt-8 max-w-md px-4">
        <div className="rounded-2xl border border-line bg-bg px-5 py-4">
          <span className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-emerald-500 text-white ring-8 ring-emerald-500/20 motion-safe:animate-[pop_.5s_ease-out] [&>svg]:h-7 [&>svg]:w-7">
            <CheckIcon />
          </span>
          <h2 className="text-center font-display font-bold">Biên nhận</h2>
          <p className="text-center font-display text-3xl font-extrabold text-accent">
            {order.amount.toLocaleString('vi-VN')}đ
          </p>
          <dl className="mt-3 border-t border-dashed border-line pt-2">
            <Line label="Mã đơn" value={order.code} />
            <Line label="Gói" value={`VIP ${order.months} tháng`} />
            {order.paidAt && <Line label="Thời gian" value={new Date(order.paidAt).toLocaleString('vi-VN')} />}
            {expires && <Line label="Dùng đến" value={expires} />}
          </dl>
          <div className="mt-2 border-t border-dashed border-line pt-3">
            <h3 className="text-sm font-bold">Bạn vừa mở khóa</h3>
            <ul className="mt-2 space-y-1.5 text-sm">
              {UNLOCKED.map((item) => (
                <li key={item} className="flex gap-2 [&>svg]:mt-0.5 [&>svg]:shrink-0 [&>svg]:text-emerald-600">
                  <CheckIcon />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <Link href="/phong-van" className={`mt-5 w-full ${button}`}>
          Vào luyện ngay
        </Link>
        <p className="mt-3 text-center text-sm text-muted">Mình cũng gửi biên nhận vào email của bạn.</p>
      </div>
    </>
  );
}

export function Checkout({ code, freeDay }: { code: string; freeDay: string | null }) {
  const me = useMe();
  const {
    data: order,
    error,
    dataUpdatedAt,
  } = useQuery({
    queryKey: ['interview-order', code],
    queryFn: () => fetchOrder(code),
    enabled: Boolean(me),
    refetchInterval: ({ state }) => {
      if (state.data?.status === 'paid') return false;
      return state.data?.secondsLeft === 0 ? LATE_POLL_MS : POLL_MS;
    },
  });

  const left = useCountdown(order?.secondsLeft, dataUpdatedAt);

  if (me === null) {
    return (
      <div className={`${shell} py-16 text-center`}>
        <p className="mb-5 text-muted">Đăng nhập bằng tài khoản đã tạo đơn để xem mã thanh toán.</p>
        <button type="button" onClick={openLogin} className={button}>
          Đăng nhập
        </button>
      </div>
    );
  }
  if (!order) {
    return (
      <div className={`${shell} py-16 text-center text-muted`} role="status">
        <p>{error ? error.message : 'Đang tải đơn hàng...'}</p>
        {error && (
          <Link href="/phong-van/bang-gia" className="mt-5 inline-block text-accent underline">
            Về bảng giá
          </Link>
        )}
      </div>
    );
  }
  if (order.status === 'paid') return <Success order={order} />;
  const amount = `${order.amount.toLocaleString('vi-VN')}đ`;
  const expired = left === 0;
  return (
    <>
      <header className="stage pt-8 pb-16 text-white">
        <div className={`${shell} text-center`}>
          <h1 className="font-display text-2xl font-extrabold">Thanh toán đơn hàng</h1>
          <Stepper current={1} />
        </div>
      </header>

      <div className={`${shell} relative -mt-8`}>
        <div className="overflow-hidden rounded-2xl border border-line bg-bg">
          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 border-b border-line bg-card px-4 py-4 sm:grid-cols-3 sm:px-6">
            <div>
              <dt className="text-xs text-muted">Mã đơn</dt>
              <dd className="font-mono font-bold">{order.code}</dd>
              <dd className="text-xs text-muted">VIP {order.months} tháng</dd>
            </div>
            <div className="text-right sm:text-center">
              <dt className="text-xs text-muted">Số tiền cần chuyển</dt>
              <dd className="font-display text-2xl font-extrabold text-accent">{amount}</dd>
            </div>
            <div className="col-span-2 flex items-center justify-between sm:col-span-1 sm:block sm:text-right">
              <dt className="text-xs text-muted sm:mb-1">{expired ? 'Trạng thái' : 'Đơn hết hạn sau'}</dt>
              <dd>
                {expired ? (
                  <span className="font-bold text-rose-700 dark:text-rose-400">Đã quá hạn</span>
                ) : (
                  <Countdown seconds={left} />
                )}
              </dd>
            </div>
          </dl>
          {!expired && (
            <div className="h-1 bg-line" aria-hidden="true">
              <div
                className="h-full bg-accent transition-[width] duration-1000 ease-linear"
                style={{ width: `${(left / (order.payMinutes * 60)) * 100}%` }}
              />
            </div>
          )}

          {expired ? (
            <div className="px-4 py-12 text-center sm:px-6">
              <p className="mx-auto max-w-md text-muted">
                Bạn đã chuyển rồi thì đừng chuyển lại: tiền về trễ vẫn được bật VIP và trang này sẽ tự cập nhật.
              </p>
              <div className="mx-auto mt-6 max-w-xs">
                <BuyButton
                  plan={{ id: order.plan, months: order.months, price: order.amount }}
                  open
                  best={false}
                  freeDay={freeDay}
                />
              </div>
            </div>
          ) : (
            <div className="grid md:grid-cols-[21rem_1fr]">
              <section className="border-b border-line px-4 py-6 text-center sm:px-6 md:border-r md:border-b-0">
                <h2 className="font-display font-bold">Quét mã bằng app ngân hàng</h2>
                <div className="relative mx-auto mt-4 w-fit p-3">
                  <span className={`${corner} top-0 left-0 rounded-tl-xl border-t-4 border-l-4`} />
                  <span className={`${corner} top-0 right-0 rounded-tr-xl border-t-4 border-r-4`} />
                  <span className={`${corner} bottom-0 left-0 rounded-bl-xl border-b-4 border-l-4`} />
                  <span className={`${corner} right-0 bottom-0 rounded-br-xl border-r-4 border-b-4`} />
                  {/* ảnh do SePay dựng theo từng đơn, next/image không tối ưu thêm được gì */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={order.qr}
                    alt={`Mã VietQR chuyển ${amount}, nội dung ${order.code}`}
                    width={256}
                    height={256}
                    className="h-auto w-64 max-w-full rounded-lg bg-white p-2"
                  />
                </div>
                <p className="mt-3 text-sm text-muted">Số tiền và nội dung được điền sẵn.</p>
                <a
                  href={order.qr}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block py-2.5 text-sm font-semibold text-accent hover:underline"
                >
                  Đang dùng điện thoại? Mở ảnh QR để lưu
                </a>
              </section>
              <section className="px-4 py-6 sm:px-6">
                <h2 className="font-display font-bold">Hoặc chuyển khoản thủ công</h2>
                <dl className="mt-2">
                  <Row label="Ngân hàng" value={order.bank} />
                  <Row label="Chủ tài khoản" value={order.holder} />
                  <Row label="Số tài khoản" value={order.account} copy={order.account} />
                  <Row label="Số tiền" value={amount} copy={String(order.amount)} />
                  <Row label="Nội dung chuyển khoản" value={order.code} copy={order.code} mark />
                </dl>
              </section>
            </div>
          )}

          {!expired && (
            <p
              className="flex items-center justify-center gap-2 border-t border-line bg-card px-4 py-3 text-sm font-semibold"
              role="status"
            >
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-accent border-t-transparent" />
              Hệ thống sẽ tự động kích hoạt sau khi bạn chuyển tiền thành công
            </p>
          )}
        </div>

        <aside className="mt-5 rounded-2xl border border-sun/60 bg-sun/10 px-5 py-4 text-sm">
          <h2 className="font-bold">Lưu ý khi chuyển khoản</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>
              Ghi đúng nội dung <strong className="font-mono">{order.code}</strong>, không thêm bớt ký tự.
            </li>
            <li>
              Chuyển đúng <strong>{amount}</strong>. Chuyển thiếu thì VIP không tự bật.
            </li>
            <li>
              Quá vài phút chưa thấy bật VIP, hãy{' '}
              <Link href="/about" className="font-semibold text-accent underline">
                liên hệ mình
              </Link>{' '}
              kèm mã đơn.
            </li>
          </ul>
        </aside>
      </div>
    </>
  );
}
