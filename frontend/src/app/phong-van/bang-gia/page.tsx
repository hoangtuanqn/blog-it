import type { Metadata } from 'next';
import Link from 'next/link';
import { formatPrice, getPricing, getTopics, lastFreeDay } from '@/lib/interview';
import { pageMetadata } from '@/lib/seo';
import { BuyButton, VipNotice } from '../_components/Buy';
import { CheckIcon, Crumbs } from '../_components/ui';

export const metadata: Metadata = pageMetadata({
  title: 'Gói VIP luyện phỏng vấn',
  description: 'So sánh gói Free, VIP 3 tháng và VIP 8 tháng. Trả một lần, không tự động trừ tiền.',
  path: '/phong-van/bang-gia',
});

const faq = (open: boolean, freeDay: string | null) => [
  [
    'Gói Free được xem gì?',
    `Mọi câu hỏi đều hiện. 20% số câu của mỗi đề mở trọn đáp án, các câu còn lại hiện đoạn mở đầu. ${
      freeDay
        ? `Phỏng vấn thử bằng giọng nói miễn phí đến hết ${freeDay}.`
        : 'Giọng nói, AI chấm và phỏng vấn thử dành cho VIP.'
    }`,
  ],
  [
    'Có hoàn tiền không?',
    'Không, nếu VIP đã kích hoạt đúng. Chỉ hoàn khi lỗi từ phía mình, xem trang chính sách hoàn tiền. Bạn đọc thử các câu miễn phí trước khi mua.',
  ],
  ['Có tự động gia hạn không?', 'Không. Bạn trả một lần cho số tháng đã chọn, hết hạn thì thôi.'],
  ['Đang còn hạn mà mua thêm thì sao?', 'Số tháng mới được cộng vào sau ngày hết hạn hiện tại.'],
  open
    ? ['Thanh toán thế nào?', 'Quét mã VietQR và giữ nguyên nội dung chuyển khoản. Tiền vào là VIP tự bật.']
    : ['Bao giờ mua được?', 'Phần thanh toán đang được hoàn thiện. Trong lúc đó bạn cứ luyện các câu miễn phí.'],
];

// bốn thứ mỗi câu VIP có mà bản miễn phí của câu đó không có; màu khớp với trang câu hỏi
const PERKS = [
  ['Đáp án mẫu trọn vẹn', 'Trả lời đủ ý, kèm code ví dụ ở câu cần code.', 'border-accent'],
  ['Ý chính cần nói được', 'Nhớ vài gạch đầu dòng là không sót ý khi bị hỏi.', 'border-emerald-500'],
  ['Câu họ có thể hỏi tiếp', 'Chuẩn bị trước cho lượt đào sâu của người phỏng vấn.', 'border-sky-500'],
  ['Lỗi khiến mất điểm', 'Biết câu nào đừng nói trước khi lỡ miệng.', 'border-rose-500'],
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
  const [{ items: plans, open, trial, grading, freeUntil }, topics] = await Promise.all([getPricing(), getTopics()]);
  const freeDay = freeUntil ? lastFreeDay(freeUntil) : null;
  const sets = topics.flatMap((topic) => topic.sets);
  const total = sets.reduce((sum, set) => sum + set.total, 0);
  const free = sets.reduce((sum, set) => sum + set.free, 0);
  const monthly = (plan: (typeof plans)[number]) => plan.price / plan.months;

  const rows = [
    ['Xem toàn bộ câu hỏi', yes, yes],
    ['Đáp án mẫu đầy đủ', `${free} câu`, `${total} câu`],
    ['Ý chính, câu nối tiếp, lỗi thường gặp', `${free} câu`, `${total} câu`],
    ['Xem thử câu VIP', `${trial} câu mỗi ngày`, 'Không giới hạn'],
    ['Đánh dấu và theo dõi câu đã luyện', yes, yes],
    ...(grading
      ? [
          ['Nghe câu hỏi và trả lời bằng giọng nói', 'Không', yes],
          [
            'Gửi câu trả lời cho AI chấm và nhận xét',
            freeDay ? `Trong phỏng vấn thử: ${grading.free} lượt mỗi 30 ngày, đến ${freeDay}` : 'Không',
            `${grading.vip} lượt mỗi 30 ngày`,
          ],
          ['Phỏng vấn thử với Tech Lead, bị hỏi vặn như thật', freeDay ? `Miễn phí đến ${freeDay}` : 'Không', yes],
        ]
      : []),
  ];

  return (
    <main id="main" className="pb-24">
      <header className="stage">
        <div className="mx-auto max-w-4xl px-4 pb-36 text-center">
          <div className="flex justify-center [&_a:hover]:text-sun [&_nav]:text-white/70">
            <Crumbs items={[{ name: 'Luyện phỏng vấn', href: '/phong-van' }, { name: 'Bảng giá' }]} />
          </div>
          <h1 className="mt-8 font-display text-4xl font-extrabold tracking-tight text-balance md:text-5xl">
            Rẻ hơn <span className="scribble text-sun">một lần trượt phỏng vấn</span>
          </h1>
          <p className="mt-4 text-lg text-white/75">Trả một lần, mở toàn bộ đáp án. Không tự động trừ tiền.</p>
          {freeDay && (
            <p className="mt-4 text-sm font-semibold text-sun">
              Phỏng vấn thử miễn phí đến hết {freeDay}. Mua VIP trong đợt này: bật ngay, thời hạn tính từ sau ngày đó.
            </p>
          )}
          <VipNotice />
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-4">
        <ul className="-mt-24 grid gap-5 md:grid-cols-2">
          {plans.map((plan, i) => {
            const best = i > 0 && i === plans.length - 1;
            const cheaper = Math.round((1 - monthly(plan) / monthly(plans[0])) * 100);
            return (
              <li
                key={plan.id}
                className={`flex flex-col rounded-3xl p-7 shadow-2xl md:p-8 ${best ? 'stage border-2 border-sun shadow-black/30' : 'border border-line bg-bg shadow-black/10'}`}
              >
                <div className="flex min-h-8 items-center justify-between gap-2">
                  <h2 className="font-display text-xl font-bold">VIP {plan.months} tháng</h2>
                  {best && cheaper > 0 && (
                    <span className="rounded-full bg-sun px-3 py-1 text-xs font-bold text-onsun">
                      Rẻ hơn {cheaper}% mỗi tháng
                    </span>
                  )}
                </div>
                <p className={`mt-1 text-sm ${best ? 'text-white/70' : 'text-muted'}`}>
                  {best ? 'Vừa ôn vừa phỏng vấn nhiều đợt, không vội.' : 'Đủ cho một đợt tìm việc.'}
                </p>
                <p className={`mt-6 font-display text-5xl font-extrabold tracking-tight ${best ? 'text-sun' : ''}`}>
                  {formatPrice(plan.price)}
                </p>
                <p className={`mt-2 mb-7 text-sm ${best ? 'text-white/70' : 'text-muted'}`}>
                  Khoảng {formatPrice(Math.round(monthly(plan) / 1000) * 1000)} mỗi tháng
                </p>
                <ul className="mb-8 space-y-3 text-sm">
                  {[
                    total
                      ? `Mở đủ ${total} đáp án, thêm ${total - free} câu so với Free`
                      : 'Mở đủ mọi đáp án khi đề lên',
                    'Ý chính, câu hỏi nối tiếp và lỗi thường gặp',
                    'Xem không giới hạn số câu mỗi ngày',
                    ...(grading
                      ? [
                          'Phỏng vấn thử bằng giọng nói, chọn đề, số câu và thời gian',
                          'Nghe câu hỏi và trả lời bằng giọng nói',
                          `AI chấm ${grading.vip} câu trả lời mỗi 30 ngày`,
                        ]
                      : []),
                    `Dùng trọn ${plan.months} tháng, không tự gia hạn`,
                  ].map((perk) => (
                    <li key={perk} className="flex items-start gap-2.5">
                      <span className={`mt-0.5 ${best ? 'text-sun' : 'text-accent'}`}>
                        <CheckIcon />
                      </span>
                      {perk}
                    </li>
                  ))}
                </ul>
                <BuyButton plan={plan} freeDay={freeDay} open={open} best={best} />
              </li>
            );
          })}
        </ul>

        <section className="mt-20">
          <h2 className="text-center font-display text-3xl font-extrabold tracking-tight text-balance">
            Mỗi câu hỏi, bạn có thêm bốn thứ
          </h2>
          <p className="mt-3 text-center text-muted">
            {total ? `Áp dụng cho cả ${total - free} câu đang khóa.` : 'Đề đang được chuẩn bị.'}
          </p>
          <ul className="mt-10 grid gap-x-10 gap-y-8 md:grid-cols-2">
            {PERKS.map(([title, text, tone]) => (
              <li key={title} className={`border-l-4 pl-5 ${tone}`}>
                <h3 className="font-display text-lg font-bold">{title}</h3>
                <p className="mt-1 text-muted">{text}</p>
              </li>
            ))}
          </ul>
        </section>

        {total > 0 && (
          <section className="mt-20">
            <h2 className="text-center font-display text-2xl font-bold">So với gói Free</h2>
            <div className="mt-6 overflow-hidden rounded-3xl border border-line">
              <table className="w-full text-sm">
                <thead className="bg-card">
                  <tr>
                    <th scope="col" className="p-4 text-left font-semibold">
                      Quyền lợi
                    </th>
                    <th scope="col" className="w-24 p-4 font-semibold md:w-40">
                      Free
                    </th>
                    <th scope="col" className="w-24 bg-accent/5 p-4 font-bold text-accent md:w-40">
                      VIP
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map(([label, freeValue, vipValue]) => (
                    <tr key={String(label)} className="border-t border-line">
                      <th scope="row" className="p-4 text-left font-medium">
                        {label}
                      </th>
                      <td className="p-4 text-center text-muted">{freeValue}</td>
                      <td className="bg-accent/5 p-4 text-center font-semibold">{vipValue}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-4 text-center text-sm text-muted">
              Chưa muốn mua?{' '}
              <Link href="/phong-van" className="font-semibold text-accent underline">
                Luyện {free} câu miễn phí trước
              </Link>
            </p>
          </section>
        )}

        <section className="mt-20">
          <h2 className="text-center font-display text-2xl font-bold">Mua trong một phút</h2>
          <ol className="mt-8 grid gap-8 md:grid-cols-3">
            {STEPS.map(([title, text], i) => (
              <li key={title} className="text-center">
                <span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-sun font-display text-lg font-extrabold text-onsun">
                  {i + 1}
                </span>
                <h3 className="mt-3 font-display font-bold">{title}</h3>
                <p className="mt-1 text-sm text-muted">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mx-auto mt-20 max-w-2xl">
          <h2 className="text-center font-display text-2xl font-bold">Câu hỏi thường gặp</h2>
          <div className="mt-6">
            {faq(open, freeDay).map(([question, answer]) => (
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
