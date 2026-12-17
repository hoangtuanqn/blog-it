import type { Metadata } from 'next';
import Link from 'next/link';
import { formatPrice, getPlans } from '@/lib/interview';
import { pageMetadata } from '@/lib/seo';
import { Crumbs } from '../_components/ui';

export const metadata: Metadata = pageMetadata({
  title: 'Gói VIP luyện phỏng vấn',
  description: 'So sánh gói Free, VIP 3 tháng và VIP 8 tháng. Trả một lần, không tự động trừ tiền.',
  path: '/phong-van/bang-gia',
});

export default async function PricingPage() {
  const plans = await getPlans();
  const cards = [
    { id: 'free', name: 'Free', price: 0, months: 0, note: 'Thử trước khi mua', best: false },
    ...plans.map((plan, i) => ({
      ...plan,
      name: `VIP ${plan.months} tháng`,
      note: `Khoảng ${formatPrice(Math.round(plan.price / plan.months / 1000) * 1000)}/tháng`,
      best: i === plans.length - 1,
    })),
  ];

  return (
    <main id="main" className="max-w-4xl mx-auto px-4 pb-24">
      <Crumbs items={[{ name: 'Luyện phỏng vấn', href: '/phong-van' }, { name: 'Bảng giá' }]} />
      <h1 className="mt-4 font-display text-3xl md:text-4xl font-extrabold tracking-tight">Chọn gói luyện phỏng vấn</h1>
      <p className="mt-2 text-muted">Trả một lần, không tự động trừ tiền.</p>
      <ul className="mt-8 grid gap-4 md:grid-cols-3">
        {cards.map((card) => (
          <li
            key={card.id}
            className={`flex flex-col rounded-2xl border p-6 ${card.best ? 'border-accent bg-accent/5' : 'border-line bg-card'}`}
          >
            <span className="min-h-6 text-xs font-bold uppercase tracking-wider text-accent">
              {card.best && 'Đáng mua nhất'}
            </span>
            <h2 className="font-display text-xl font-bold">{card.name}</h2>
            <p className="mt-2 font-display text-3xl font-extrabold">{formatPrice(card.price)}</p>
            <p className="mt-1 text-sm text-muted">{card.note}</p>
            <p className="mt-4 mb-6 text-sm">
              {card.months
                ? `Xem toàn bộ đáp án của mọi đề, không giới hạn, trong ${card.months} tháng.`
                : 'Mở trọn 20% số câu của mỗi đề.'}
            </p>
            {card.months ? (
              <button
                type="button"
                disabled
                className="mt-auto min-h-11 rounded-full bg-accent font-semibold text-onacc opacity-50"
              >
                Thanh toán sắp mở
              </button>
            ) : (
              <Link
                href="/phong-van"
                className="mt-auto flex min-h-11 items-center justify-center rounded-full border border-line font-semibold hover:border-accent"
              >
                Luyện miễn phí
              </Link>
            )}
          </li>
        ))}
      </ul>
    </main>
  );
}
