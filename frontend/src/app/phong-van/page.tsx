import type { Metadata } from 'next';
import Link from 'next/link';
import { formatPrice, getPlans, getSample, getTopics } from '@/lib/interview';
import { renderMarkdown } from '@/lib/markdown';
import { pageMetadata } from '@/lib/seo';
import { PracticeCard } from './_components/PracticeCard';
import { SearchButton } from './_components/SearchButton';
import { LevelBar } from './_components/ui';

export const metadata: Metadata = pageMetadata({
  title: 'Luyện phỏng vấn IT: câu hỏi kèm đáp án mẫu',
  description:
    'Câu hỏi phỏng vấn IT theo chủ đề và cấp độ Fresher, Junior, Mid, Senior, kèm đáp án mẫu, ý chính và lỗi thường gặp.',
  path: '/phong-van',
});

const HELPS = [
  ['Đáp án mẫu', 'Một cách trả lời mạch lạc, kèm code khi câu hỏi cần.'],
  ['Ý chính', 'Vài gạch đầu dòng để bạn nhớ và nói lại bằng lời của mình.'],
  ['Câu hỏi nối tiếp', 'Người phỏng vấn thường hỏi gì sau câu đó.'],
  ['Lỗi thường gặp', 'Những chỗ ứng viên hay trả lời sai.'],
];

export default async function InterviewHome() {
  const [topics, sample, plans] = await Promise.all([getTopics(), getSample(), getPlans()]);
  const sets = topics.flatMap((topic) => topic.sets);
  const total = sets.reduce((sum, set) => sum + set.total, 0);
  const free = sets.reduce((sum, set) => sum + set.free, 0);
  const monthly = plans.map((plan) => Math.round(plan.price / plan.months / 1000) * 1000);

  return (
    <main id="main" className="pb-24">
      <section className="border-b border-line bg-gradient-to-b from-accent/10 to-transparent">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 lg:grid-cols-[1.1fr_1fr] lg:py-20">
          <div className="min-w-0">
            <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight text-balance md:text-6xl">
              Trả lời được trước khi vào phòng phỏng vấn
            </h1>
            <p className="mt-5 max-w-xl text-lg text-muted">
              {total > 0
                ? `${total} câu hỏi chia theo cấp độ từ Fresher đến Senior. ${free} câu đọc trọn miễn phí, không cần đăng nhập.`
                : 'Bộ câu hỏi đang được chuẩn bị.'}
            </p>
            <div className="mt-8 max-w-xl">
              <SearchButton big />
            </div>
          </div>
          {sample && (
            <PracticeCard
              title={sample.title}
              level={sample.level}
              setName={sample.setName}
              path={sample.path}
              answerHtml={renderMarkdown(sample.excerpt).sections.join('\n')}
            />
          )}
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4">
        <section className="pt-14">
          <h2 className="font-display text-2xl font-bold md:text-3xl">Chọn đề bạn sắp bị hỏi</h2>
          {topics.length === 0 && (
            <p className="mt-4 rounded-xl border border-line bg-card p-6 text-muted">
              Đề đang được chuẩn bị. Trong lúc chờ, bạn có thể{' '}
              <Link href="/" className="text-accent underline">
                đọc bài mới nhất
              </Link>
              .
            </p>
          )}
          {topics.map((topic) => (
            <div key={topic.slug} id={topic.slug} className="mt-8 scroll-mt-24">
              <h3 className="font-semibold text-muted">{topic.name}</h3>
              <ul className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {topic.sets.map((set) => (
                  <li key={set.slug}>
                    <Link
                      href={`/phong-van/${topic.slug}/${set.slug}`}
                      className="block h-full rounded-3xl border border-line bg-card p-5 transition hover:-translate-y-1 hover:border-accent hover:shadow-lg hover:shadow-black/5"
                    >
                      <span className="flex items-center gap-3">
                        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-accent font-display text-lg font-extrabold text-onacc">
                          {set.name.slice(0, 2)}
                        </span>
                        <span>
                          <span className="block font-display text-lg font-bold">{set.name}</span>
                          <span className="block text-sm text-muted">
                            {set.total} câu, {set.free} miễn phí
                          </span>
                        </span>
                      </span>
                      <span className="mt-5 block">
                        <LevelBar levels={set.levels} />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>

        <section className="mt-16">
          <h2 className="font-display text-2xl font-bold md:text-3xl">Mỗi câu hỏi có gì</h2>
          <dl className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
            {HELPS.map(([name, text]) => (
              <div key={name} className="border-t-2 border-accent pt-4">
                <dt className="font-semibold">{name}</dt>
                <dd className="mt-1 text-sm text-muted">{text}</dd>
              </div>
            ))}
          </dl>
        </section>

        {monthly.length > 0 && (
          <section className="mt-16 flex flex-col items-start justify-between gap-5 rounded-3xl bg-accent p-8 text-onacc md:flex-row md:items-center">
            <div>
              <h2 className="font-display text-2xl font-bold">
                Mở mọi đáp án, từ {formatPrice(Math.min(...monthly))} mỗi tháng
              </h2>
              <p className="mt-1 opacity-90">Trả một lần, không tự động trừ tiền.</p>
            </div>
            <Link
              href="/phong-van/bang-gia"
              className="flex min-h-12 items-center rounded-full bg-bg px-6 font-semibold text-fg hover:opacity-90"
            >
              Xem gói VIP
            </Link>
          </section>
        )}
      </div>
    </main>
  );
}
