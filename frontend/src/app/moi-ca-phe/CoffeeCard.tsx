'use client';

import { useState } from 'react';
import { FaArrowUpRightFromSquare, FaCheck, FaRegCopy } from 'react-icons/fa6';
import type { Coffee } from '@/lib/api';
import { toast } from '@/lib/toast';

// 0 là để người chuyển tự nhập trong app ngân hàng
const AMOUNTS = [
  { value: 20000, emoji: '☕', name: 'Một ly đen đá', price: '20.000đ' },
  { value: 50000, emoji: '🧋', name: 'Ly ngon hơn chút', price: '50.000đ' },
  { value: 100000, emoji: '🍰', name: 'Cà phê kèm bánh', price: '100.000đ' },
  { value: 0, emoji: '💛', name: 'Tùy tấm lòng', price: 'Tự nhập' },
];

async function copy(value: string, label: string) {
  try {
    await navigator.clipboard.writeText(value);
    toast(`Đã chép ${label.toLowerCase()}`);
  } catch {
    toast('Không chép được, bạn chọn và chép tay nhé');
  }
}

export function CoffeeCard({ coffee }: { coffee: Coffee }) {
  const [amount, setAmount] = useState(AMOUNTS[0].value);
  const url = new URL(coffee.qr);
  if (amount) url.searchParams.set('amount', String(amount));
  const qr = url.toString();

  const rows = [
    { label: 'Ngân hàng', value: coffee.bank },
    { label: 'Chủ tài khoản', value: coffee.holder },
    { label: 'Số tài khoản', value: coffee.account, copyable: true },
    { label: 'Nội dung', value: coffee.memo, copyable: true },
  ];

  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
      <fieldset className="min-w-0">
        <legend className="mb-3 font-display text-lg font-bold">1. Chọn món mời mình</legend>
        <div className="grid grid-cols-2 gap-3">
          {AMOUNTS.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={amount === option.value}
              onClick={() => setAmount(option.value)}
              className="group relative rounded-2xl border-2 border-line bg-card p-4 text-left transition hover:-translate-y-0.5 hover:border-accent aria-pressed:border-accent aria-pressed:bg-accent/10 motion-reduce:transform-none"
            >
              <span aria-hidden="true" className="block text-3xl">
                {option.emoji}
              </span>
              <span className="mt-2 block text-sm font-semibold">{option.name}</span>
              <span className="block text-lg font-extrabold tabular-nums text-accent">{option.price}</span>
              <span className="absolute right-3 top-3 hidden size-6 place-items-center rounded-full bg-accent text-xs text-onacc group-aria-pressed:grid">
                <FaCheck aria-hidden="true" />
              </span>
            </button>
          ))}
        </div>
      </fieldset>

      <section
        aria-label="Quét mã để chuyển khoản"
        className="rounded-3xl bg-stage p-5 text-white shadow-xl lg:row-span-2"
      >
        <h2 className="font-display text-lg font-bold">2. Quét mã bằng app ngân hàng</h2>
        {/* giữ sẵn khung theo tỉ lệ ảnh để đổi mức tiền không làm trang nhảy */}
        <div className="mx-auto mt-4 aspect-[540/640] w-full max-w-72 rounded-2xl bg-white p-2">
          {/* eslint-disable-next-line @next/next/no-img-element -- ảnh QR do VietQR vẽ */}
          <img src={qr} alt="Mã VietQR chuyển khoản mời cà phê" className="size-full object-contain" />
        </div>
        <p role="status" className="mt-4 text-center text-sm font-semibold text-sun">
          {amount ? `Mã đã điền sẵn ${amount.toLocaleString('vi-VN')}đ` : 'Bạn tự nhập số tiền trong app'}
        </p>
        <a
          href={qr}
          target="_blank"
          rel="noreferrer"
          className="mt-3 flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/30 text-sm font-semibold hover:border-sun hover:text-sun"
        >
          Lưu ảnh QR về máy
          <FaArrowUpRightFromSquare aria-hidden="true" className="size-3" />
        </a>
      </section>

      <section aria-labelledby="manual" className="min-w-0">
        <h2 id="manual" className="mb-3 font-display text-lg font-bold">
          Hoặc chuyển khoản tay
        </h2>
        <dl className="rounded-2xl border border-line px-4 text-sm">
          {rows.map((row) => (
            <div key={row.label} className="flex min-h-13 items-center gap-3 border-b border-line last:border-0">
              <dt className="w-24 shrink-0 text-muted sm:w-28">{row.label}</dt>
              <dd className="min-w-0 flex-1 font-semibold break-words">{row.value}</dd>
              {row.copyable && (
                <button
                  type="button"
                  onClick={() => void copy(row.value, row.label)}
                  aria-label={`Sao chép ${row.label.toLowerCase()}`}
                  title={`Sao chép ${row.label.toLowerCase()}`}
                  className="-mr-2 grid size-11 shrink-0 place-items-center rounded-lg text-muted hover:bg-card hover:text-accent"
                >
                  <FaRegCopy aria-hidden="true" />
                </button>
              )}
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
