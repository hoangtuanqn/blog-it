'use client';

import { useState } from 'react';
import { FaRegCopy } from 'react-icons/fa6';
import type { Coffee } from '@/lib/api';
import { toast } from '@/lib/toast';

// 0 là để người chuyển tự nhập trong app ngân hàng
const AMOUNTS = [
  { value: 20000, label: '20.000đ' },
  { value: 50000, label: '50.000đ' },
  { value: 100000, label: '100.000đ' },
  { value: 0, label: 'Số khác' },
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
    <div className="mt-6 grid items-start gap-6 rounded-xl border border-line p-4 sm:grid-cols-[13rem_minmax(0,1fr)] sm:p-5">
      <figure className="mx-auto w-full max-w-52">
        {/* giữ sẵn khung theo tỉ lệ ảnh để đổi mức tiền không làm trang nhảy */}
        <div className="aspect-[540/640] rounded-lg border border-line bg-white p-1">
          {/* eslint-disable-next-line @next/next/no-img-element -- ảnh QR do VietQR vẽ */}
          <img src={qr} alt="Mã VietQR chuyển khoản mời cà phê" className="size-full object-contain" />
        </div>
        <figcaption className="text-center">
          <a
            href={qr}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center text-[13px] text-accent underline"
          >
            Lưu ảnh QR
          </a>
        </figcaption>
      </figure>

      <div className="min-w-0">
        <div role="group" aria-label="Số tiền" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {AMOUNTS.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={amount === option.value}
              onClick={() => setAmount(option.value)}
              className="min-h-11 rounded-md border border-line px-1 text-sm font-medium text-muted hover:border-accent hover:text-accent aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-onacc sm:min-h-9"
            >
              {option.label}
            </button>
          ))}
        </div>
        <dl className="mt-3 text-sm">
          {rows.map((row) => (
            <div key={row.label} className="flex min-h-11 items-center gap-3 border-b border-line last:border-0">
              <dt className="w-24 shrink-0 text-muted sm:w-28">{row.label}</dt>
              <dd className="min-w-0 flex-1 font-semibold break-all">{row.value}</dd>
              {row.copyable && (
                <button
                  type="button"
                  onClick={() => void copy(row.value, row.label)}
                  aria-label={`Sao chép ${row.label.toLowerCase()}`}
                  title={`Sao chép ${row.label.toLowerCase()}`}
                  className="-mr-2 grid size-11 shrink-0 place-items-center rounded-lg text-muted hover:text-accent"
                >
                  <FaRegCopy aria-hidden="true" />
                </button>
              )}
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
