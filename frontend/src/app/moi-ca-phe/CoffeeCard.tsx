'use client';

import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { FaRegCopy } from 'react-icons/fa6';
import { fetchCoffeeStatus, saveCoffeeNote } from '@/api-requests/coffee';
import { COFFEE } from '@/config/constants';
import { useDebounce } from '@/hooks/useDebounce';
import { useStorage } from '@/hooks/useStorage';
import type { Coffee } from '@/lib/api';
import { toast } from '@/lib/toast';

// 0 là để người chuyển tự nhập trong app ngân hàng
const AMOUNTS = [
  { value: 20000, label: '20.000đ' },
  { value: 50000, label: '50.000đ' },
  { value: 100000, label: '100.000đ' },
  { value: 0, label: 'Số khác' },
];

const FIELD = 'w-full rounded-md border border-field bg-bg px-3 py-2 text-base sm:text-sm';

const newCode = () => {
  const [random] = crypto.getRandomValues(new Uint32Array(1));
  return COFFEE.codePrefix + String(random % 10 ** COFFEE.codeDigits).padStart(COFFEE.codeDigits, '0');
};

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
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  // mã giữ trong máy: chuyển sang app ngân hàng rồi quay lại, trang tải lại vẫn chờ đúng giao dịch
  const [code, setCode] = useStorage('coffee-code', '');
  const note = useDebounce(JSON.stringify({ name: name.trim(), message: message.trim() }), 600);

  useEffect(() => {
    if (!code) setCode(newCode());
  }, [code, setCode]);

  useEffect(() => {
    const value = JSON.parse(note) as { name: string; message: string };
    if (!code || (!value.name && !value.message)) return;
    saveCoffeeNote(code, value).catch((error: Error) => toast(error.message));
  }, [code, note]);

  const { data: status } = useQuery({
    queryKey: ['coffee', code],
    queryFn: () => fetchCoffeeStatus(code),
    enabled: Boolean(code),
    refetchInterval: (query) => (query.state.data?.paid ? false : COFFEE.pollMs),
  });

  if (status?.paid) {
    return (
      <div role="status" className="mt-6 rounded-xl border border-line p-6 text-center">
        <p className="font-display text-xl font-bold">Đã nhận được rồi, cảm ơn bạn nhiều!</p>
        <p className="mt-2 text-muted">Bạn vừa mời mình {status.amount?.toLocaleString('vi-VN')}đ.</p>
        <button
          type="button"
          onClick={() => {
            setName('');
            setMessage('');
            setCode(newCode());
          }}
          className="mt-4 min-h-11 rounded-md border border-line px-4 text-sm font-medium hover:border-accent hover:text-accent"
        >
          Mời thêm ly nữa
        </button>
      </div>
    );
  }

  const url = new URL(coffee.qr);
  if (amount) url.searchParams.set('amount', String(amount));
  url.searchParams.set('addInfo', code);
  const qr = url.toString();

  const rows = [
    { label: 'Ngân hàng', value: coffee.bank },
    { label: 'Chủ tài khoản', value: coffee.holder },
    { label: 'Số tài khoản', value: coffee.account, copyable: true },
    { label: 'Nội dung', value: code, copyable: true },
  ];

  return (
    <div className="mt-6 grid items-start gap-6 rounded-xl border border-line p-4 sm:grid-cols-[13rem_minmax(0,1fr)] sm:p-5">
      <figure className="mx-auto w-full max-w-52">
        {/* giữ sẵn khung theo tỉ lệ ảnh để đổi mức tiền không làm trang nhảy */}
        <div className="aspect-[540/640] rounded-lg border border-line bg-white p-1">
          {/* chưa có mã thì chưa vẽ QR, kẻo người quét chuyển thiếu nội dung */}
          {code && (
            // eslint-disable-next-line @next/next/no-img-element -- ảnh QR do VietQR vẽ
            <img src={qr} alt="Mã VietQR chuyển khoản mời cà phê" className="size-full object-contain" />
          )}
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
          <p className="text-[13px] text-muted">Đang chờ tiền vào…</p>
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

        <label className="mt-4 block text-sm">
          <span className="text-muted">Tên của bạn (không bắt buộc)</span>
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={COFFEE.nameMax}
            autoComplete="nickname"
            className={`mt-1 ${FIELD}`}
          />
        </label>
        <label className="mt-3 block text-sm">
          <span className="text-muted">Lời nhắn (không bắt buộc)</span>
          <textarea
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            maxLength={COFFEE.messageMax}
            rows={2}
            className={`mt-1 ${FIELD}`}
          />
        </label>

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
