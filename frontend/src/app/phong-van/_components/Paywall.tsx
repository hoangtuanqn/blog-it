import Link from 'next/link';
import { formatPrice, type Plan } from '@/lib/interview';
import { LockIcon } from './ui';

// độ dài dòng giả, chỉ để tạo hình khối chữ phía sau lớp mờ
const FAKE_LINES = [96, 88, 92, 60, 94, 82, 90, 45];

export function Paywall({ plans }: { plans: Plan[] }) {
  return (
    <div className="paywall relative mt-4">
      <div className="space-y-3.5 blur-[6px] select-none" aria-hidden="true">
        {FAKE_LINES.map((width, i) => (
          <div key={i} className="h-3.5 rounded bg-fg/20" style={{ width: `${width}%` }} />
        ))}
        <div className="h-40 rounded-xl bg-fg/10" />
      </div>
      <div className="stage relative -mt-52 rounded-2xl p-6 shadow-2xl shadow-black/30 md:p-8">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-sun text-onsun">
          <LockIcon className="h-6 w-6" />
        </span>
        <h2 className="mt-4 font-display text-2xl font-extrabold">Còn lại của đáp án dành cho VIP</h2>
        <p className="mt-2 text-white/75">
          Đáp án đầy đủ, ý chính, câu hỏi nối tiếp và lỗi thường gặp, cho mọi câu của mọi đề.
        </p>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {plans.map((plan, i) => {
            const best = i === plans.length - 1;
            return (
              <Link
                key={plan.id}
                href="/phong-van/bang-gia"
                className={`rounded-xl p-4 transition hover:-translate-y-0.5 ${best ? 'bg-sun text-onsun' : 'border border-white/25 hover:border-white/60'}`}
              >
                <span className="block text-sm font-semibold">
                  {plan.months} tháng{best && ', tiết kiệm nhất'}
                </span>
                <span className="mt-1 block font-display text-2xl font-extrabold">{formatPrice(plan.price)}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
