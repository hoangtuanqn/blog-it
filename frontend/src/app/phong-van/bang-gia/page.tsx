import type { Metadata } from 'next';
import Link from 'next/link';
import { formatPrice, getPricing, getTopics } from '@/lib/interview';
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
  ['Đang còn hạn mà mua thêm thì sao?', 'Số tháng mới được cộng vào sau ngày hết hạn hiện tại.'],
  open
    ? ['Thanh toán thế nào?', 'Quét mã VietQR và giữ nguyên nội dung chuyển khoản. Tiền vào là VIP tự bật.']
    : ['Bao giờ mua được?', 'Phần thanh toán đang được hoàn thiện. Trong lúc đó bạn cứ luyện các câu miễn phí.'],
];

const STEPS = [
  ['Chọn gói', 'Đăng nhập rồi bấm mua gói bạn cần.'],
  ['Quét VietQR', 'Số tiền và nội dung đã điền sẵn trong mã.'],
  ['Đọc ngay', 'Tiền vào là đáp án mở khóa, không phải chờ duyệt.'],
];

const yes = (
  <span className="inline-grid place-items-center text-accent">
    <CheckIcon />
    <span className="sr-only">Có</span>
  </span>
);

export default async function PricingPage() {
  const [{ items: plans, open, trial }, topics] = await Promise.all([getPricing(), getTopics()]);
  const sets = topics.flatMap((topic) => topic.sets);
  const total = sets.reduce((sum, set) => sum + set.total, 0);
  const free = sets.reduce((sum, set) => sum + set.free, 0);
  const monthly = (plan: (typeof plans)[number]) => plan.price / plan.months;

  const rows = [
    ['Xem toàn bộ câu hỏi', yes, yes],
    ['Đáp án mẫu đầy đủ', `${free} câu`, `${total} câu`],
    ['Ý chính, câu nối tiếp, lỗi thường gặp', `${free} câu`, `${total} câu`],
    ['Xem thử câu VIP', `${trial} câu mỗi ngày`, 'Không giới hạn'],
    ['Đánh dấu câu đã luyện', yes, yes],
  ];
  // điện thoại: tên quyền lợi chiếm cả hàng, ba cột giá trị nằm dưới
  const grid = 'grid grid-cols-3 md:grid-cols-[1.7fr_1fr_1fr_1fr]';
  const label = 'col-span-3 pt-4 font-medium md:col-span-1 md:py-4';
  const cell = 'self-center py-3 text-center md:py-4';

  return (
    <main id="main" className="pb-24">
      <header className="stage">
        <div className="mx-auto max-w-4xl px-4 pb-14 text-center">
          <div className="flex justify-center [&_a:hover]:text-sun [&_nav]:text-white/70">
            <Crumbs items={[{ name: 'Luyện phỏng vấn', href: '/phong-van' }, { name: 'Bảng giá' }]} />
          </div>
          <h1 className="mt-8 font-display text-4xl font-extrabold tracking-tight text-balance md:text-5xl">
            Rẻ hơn <span className="scribble text-sun">một lần trượt phỏng vấn</span>
          </h1>
          <p className="mt-4 text-lg text-white/75">Trả một lần, mở toàn bộ đáp án. Không tự động trừ tiền.</p>
          <VipNotice />
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-4">
        <div role="table" aria-label="So sánh các gói" className="mt-10 text-sm">
          <div role="row" className={`${grid} items-end border-b-2 border-fg pb-5 text-center`}>
            <span role="columnheader" className="hidden md:block">
              <span className="sr-only">Quyền lợi</span>
            </span>
            <div role="columnheader">
              <p className="font-semibold">Free</p>
              <p className="mt-2 font-display text-xl font-extrabold md:text-3xl">0đ</p>
              <p className="mt-1 text-xs text-muted">mãi mãi</p>
            </div>
            {plans.map((plan) => (
              <div role="columnheader" key={plan.id}>
                <p className="font-semibold">VIP {plan.months} tháng</p>
                <p className="mt-2 font-display text-xl font-extrabold md:text-3xl">{formatPrice(plan.price)}</p>
                <p className="mt-1 text-xs text-muted">{formatPrice(Math.round(monthly(plan) / 1000) * 1000)}/tháng</p>
              </div>
            ))}
          </div>
          {rows.map(([name, freeValue, vipValue]) => (
            <div role="row" key={String(name)} className={`${grid} border-b border-line`}>
              <span role="rowheader" className={label}>
                {name}
              </span>
              <span role="cell" className={`${cell} text-muted`}>
                {freeValue}
              </span>
              {plans.map((plan) => (
                <span role="cell" key={plan.id} className={`${cell} font-semibold`}>
                  {vipValue}
                </span>
              ))}
            </div>
          ))}
          <div role="row" className={`${grid} items-start pt-5`}>
            <span role="cell" className="hidden md:block" />
            <span role="cell" className="px-1 text-center">
              <Link
                href="/phong-van"
                className="flex min-h-12 items-center justify-center font-semibold text-accent underline underline-offset-4"
              >
                Luyện miễn phí
              </Link>
            </span>
            {plans.map((plan, i) => (
              <span role="cell" key={plan.id} className="px-1">
                <BuyButton plan={plan.id} open={open} best={i === plans.length - 1} />
              </span>
            ))}
          </div>
        </div>

        <section className="mt-20">
          <h2 className="text-center font-display text-2xl font-bold">Mua trong một phút</h2>
          <ol className="mt-8 grid gap-6 md:grid-cols-3">
            {STEPS.map(([title, text], i) => (
              <li key={title} className="border-t border-line pt-4">
                <h3 className="font-display font-bold">
                  {i + 1}. {title}
                </h3>
                <p className="mt-1 text-sm text-muted">{text}</p>
              </li>
            ))}
          </ol>
        </section>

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
