import type { Metadata } from 'next';
import Link from 'next/link';
import { formatPrice, getPricing } from '@/lib/interview';
import { pageMetadata } from '@/lib/seo';
import { BuyButton, VipNotice } from '../_components/Buy';
import { CheckIcon, Crumbs } from '../_components/ui';

export const metadata: Metadata = pageMetadata({
  title: 'Gói VIP luyện phỏng vấn',
  description: 'So sánh gói Free, VIP 3 tháng và VIP 8 tháng. Trả một lần, không tự động trừ tiền.',
  path: '/phong-van/bang-gia',
});

const faq = (open: boolean) => [
  [
    'Gói Free được xem gì?',
    'Mọi câu hỏi đều hiện. 20% số câu của mỗi đề mở trọn đáp án, các câu còn lại hiện đoạn mở đầu.',
  ],
  ['Có tự động gia hạn không?', 'Không. Bạn trả một lần cho số tháng đã chọn, hết hạn thì thôi.'],
  open
    ? ['Thanh toán thế nào?', 'Quét mã VietQR và giữ nguyên nội dung chuyển khoản. Tiền vào là VIP tự bật.']
    : ['Bao giờ mua được?', 'Phần thanh toán đang được hoàn thiện. Trong lúc đó bạn cứ luyện các câu miễn phí.'],
];

const VIP_FEATURES = ['Đáp án mẫu của mọi câu hỏi', 'Ý chính và lỗi thường gặp', 'Câu hỏi nối tiếp'];

export default async function PricingPage() {
  const { items: plans, open } = await getPricing();
  const cards = [
    { id: 'free', name: 'Free', price: 0, months: 0, note: 'Thử trước khi mua', best: false },
    ...plans.map((plan, i) => ({
      ...plan,
      name: `VIP ${plan.months} tháng`,
      note: `Khoảng ${formatPrice(Math.round(plan.price / plan.months / 1000) * 1000)} mỗi tháng`,
      best: i === plans.length - 1,
    })),
  ];

  return (
    <main id="main" className="pb-24">
      <header className="stage">
        <div className="mx-auto max-w-5xl px-4 pb-32 text-center">
          <div className="flex justify-center [&_a:hover]:text-sun [&_nav]:text-white/70">
            <Crumbs items={[{ name: 'Luyện phỏng vấn', href: '/phong-van' }, { name: 'Bảng giá' }]} />
          </div>
          <h1 className="mt-8 font-display text-4xl font-extrabold tracking-tight md:text-5xl">
            Rẻ hơn <span className="scribble text-sun">một lần trượt phỏng vấn</span>
          </h1>
          <p className="mt-4 text-lg text-white/75">Trả một lần, không tự động trừ tiền.</p>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4">
        <VipNotice />
        <ul className="-mt-20 grid items-stretch gap-4 md:grid-cols-3">
          {cards.map((card) => (
            <li
              key={card.id}
              className={`flex flex-col rounded-3xl bg-bg p-7 shadow-xl shadow-black/10 transition hover:-translate-y-1 ${card.best ? 'border-[3px] border-sun' : 'border border-line'}`}
            >
              <div className="flex min-h-8 items-center justify-between gap-2">
                <h2 className="font-display text-lg font-bold">{card.name}</h2>
                {card.best && (
                  <span className="rounded-full bg-sun px-3 py-1 text-xs font-bold text-onsun">Đáng mua nhất</span>
                )}
              </div>
              <p className="mt-4 font-display text-4xl font-extrabold tracking-tight">{formatPrice(card.price)}</p>
              <p className="mt-2 text-sm text-muted">{card.note}</p>
              <ul className="my-7 space-y-3 border-t border-line pt-6 text-sm">
                {(card.months
                  ? [...VIP_FEATURES, `Dùng trong ${card.months} tháng`]
                  : ['Xem mọi câu hỏi', '20% số câu mở trọn đáp án', 'Đánh dấu câu đã luyện']
                ).map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5">
                    <span className="mt-0.5 text-accent">
                      <CheckIcon />
                    </span>
                    {feature}
                  </li>
                ))}
              </ul>
              {card.months ? (
                <BuyButton plan={card.id} open={open} best={card.best} />
              ) : (
                <Link
                  href="/phong-van"
                  className="mt-auto flex min-h-12 items-center justify-center rounded-xl bg-accent font-bold text-onacc hover:opacity-90"
                >
                  Luyện miễn phí
                </Link>
              )}
            </li>
          ))}
        </ul>
        <section className="mx-auto mt-20 max-w-2xl">
          <h2 className="text-center font-display text-2xl font-bold">Câu hỏi thường gặp</h2>
          <div className="mt-6">
            {faq(open).map(([question, answer]) => (
              <details key={question} className="border-b border-line">
                <summary className="flex min-h-14 items-center font-semibold">{question}</summary>
                <p className="pb-4 text-muted">{answer}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
