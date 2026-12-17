import Link from 'next/link';
import { formatPrice, type Plan } from '@/lib/interview';
import { LockIcon } from './ui';

// độ dài dòng giả, chỉ để tạo hình khối chữ phía sau lớp mờ
const FAKE_LINES = [96, 88, 92, 60, 0, 94, 82, 90, 45, 0, 87, 95, 70];

export function Paywall({ plans }: { plans: Plan[] }) {
  return (
    <div className="paywall relative mt-4">
      <div className="space-y-3 blur-sm select-none" aria-hidden="true">
        {FAKE_LINES.map((width, i) => (
          <div key={i} className="h-3.5 rounded bg-muted/30" style={{ width: `${width}%` }} />
        ))}
        <div className="h-28 rounded-xl bg-muted/20" />
      </div>
      <div className="absolute inset-0 flex items-start justify-center bg-gradient-to-b from-bg/10 via-bg/70 to-bg px-2 pt-6">
        <div className="w-full max-w-md rounded-2xl border border-line bg-bg p-6 text-center shadow-xl shadow-black/10">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-accent/10 text-accent">
            <LockIcon className="h-6 w-6" />
          </span>
          <h2 className="mt-3 font-display text-xl font-bold">Đáp án đầy đủ dành cho VIP</h2>
          <p className="mt-2 text-sm text-muted">
            Mở toàn bộ đáp án, ý chính, câu hỏi nối tiếp và lỗi thường gặp của mọi đề.
          </p>
          <div className="mt-5 grid grid-cols-2 gap-3">
            {plans.map((plan, i) => (
              <Link
                key={plan.id}
                href="/phong-van/bang-gia"
                className={`rounded-xl border px-3 py-3 transition hover:border-accent ${i === plans.length - 1 ? 'border-accent bg-accent/10' : 'border-line'}`}
              >
                <span className="block text-sm font-semibold">{plan.months} tháng</span>
                <span className="block font-display text-lg font-extrabold text-accent">{formatPrice(plan.price)}</span>
              </Link>
            ))}
          </div>
          <Link
            href="/phong-van/bang-gia"
            className="mt-3 flex min-h-11 items-center justify-center rounded-full bg-accent font-semibold text-onacc hover:opacity-90 transition"
          >
            Mở khóa VIP
          </Link>
        </div>
      </div>
    </div>
  );
}
