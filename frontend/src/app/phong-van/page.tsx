import type { Metadata } from 'next';
import Link from 'next/link';
import { formatPrice, getOutline, getPricing, getSet, getTopics } from '@/lib/interview';
import { pageMetadata } from '@/lib/seo';
import { ProgressCard } from './_components/ProgressCard';
import { QuestionList } from './_components/QuestionList';
import { SearchButton } from './_components/SearchButton';
import { TechIcon } from './_components/TechIcon';

export const metadata: Metadata = pageMetadata({
  title: 'Luyện phỏng vấn IT: câu hỏi kèm đáp án mẫu',
  description:
    'Câu hỏi phỏng vấn IT theo chủ đề và cấp độ Fresher, Junior, Mid, Senior, kèm đáp án mẫu, ý chính và lỗi thường gặp.',
  path: '/phong-van',
});

export default async function InterviewHome() {
  const [topics, { items: plans }] = await Promise.all([getTopics(), getPricing()]);
  const sets = topics.flatMap((topic) => topic.sets.map((set) => ({ ...set, topic })));
  const total = sets.reduce((sum, set) => sum + set.total, 0);
  const free = sets.reduce((sum, set) => sum + set.free, 0);
  const featured = [...sets].sort((a, b) => b.total - a.total)[0];
  const [preview, outline] = featured
    ? await Promise.all([
        getSet(featured.topic.slug, featured.slug, ''),
        getOutline(featured.topic.slug, featured.slug),
      ])
    : [null, []];
  const featuredHref = featured ? `/phong-van/${featured.topic.slug}/${featured.slug}` : '/phong-van';

  return (
    <main id="main" className="pb-24">
      <section className="stage">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 lg:grid-cols-[1fr_28rem] lg:py-20">
          <div className="min-w-0">
            <h1 className="font-display text-[2.6rem] font-extrabold leading-[1.15] tracking-tight text-balance md:text-6xl">
              Vào phỏng vấn với <span className="scribble text-sun">câu trả lời</span> đã tập trước
            </h1>
            <p className="mt-6 max-w-lg text-lg text-white/75">
              Được hỏi, tự trả lời, rồi đối chiếu với đáp án mẫu. Không cần đăng nhập để bắt đầu.
            </p>
            <div className="mt-8 max-w-lg text-fg">
              <SearchButton big />
            </div>
            <p className="mt-5 text-sm text-white/60">
              {total} câu hỏi theo cấp độ, {free} câu mở trọn đáp án cho mọi người.
            </p>
          </div>
          {featured && (
            <div className="min-w-0">
              <ProgressCard
                name={featured.name}
                href={featuredHref}
                icon={<TechIcon slug={featured.slug} name={featured.name} />}
                items={outline}
              />
            </div>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4">
        {!featured && (
          <p className="mt-12 rounded-xl border border-line bg-card p-6 text-muted">
            Đề đang được chuẩn bị. Trong lúc chờ, bạn có thể{' '}
            <Link href="/" className="text-accent underline">
              đọc bài mới nhất
            </Link>
            .
          </p>
        )}

        {featured && (
          <section className="grid gap-8 pt-16 lg:grid-cols-[20rem_minmax(0,1fr)]">
            <div>
              <h2 className="font-display text-3xl font-extrabold tracking-tight">Đề luyện</h2>
              <div className="-mx-1 mt-4 px-1 pb-1 lg:max-h-[36rem] lg:overflow-y-auto">
                {topics.map((topic) => (
                  <div key={topic.slug} id={topic.slug} className="mt-4 scroll-mt-24 first:mt-0">
                    <h3 className="text-sm font-semibold text-muted">{topic.name}</h3>
                    <ul className="mt-2 space-y-2.5">
                      {topic.sets.map((set) => {
                        const shown = set.slug === featured.slug && topic.slug === featured.topic.slug;
                        return (
                          <li key={set.slug}>
                            <Link
                              href={`/phong-van/${topic.slug}/${set.slug}`}
                              className={`flex items-center gap-4 rounded-2xl border p-3 transition hover:border-accent hover:bg-accent/5 ${shown ? 'border-accent bg-accent/5' : 'border-line bg-card'}`}
                            >
                              <TechIcon slug={set.slug} name={set.name} />
                              <span className="min-w-0">
                                <span className="block truncate font-display font-bold">{set.name}</span>
                                <span className="block text-sm text-muted">{set.total} câu hỏi</span>
                              </span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
            {preview && (
              <div className="min-w-0">
                <div className="mb-4 flex items-end justify-between gap-4">
                  <h3 className="font-display text-xl font-bold">Vài câu trong đề {featured.name}</h3>
                  <Link href={featuredHref} className="py-2 text-sm font-semibold text-accent hover:underline">
                    Xem cả {featured.total} câu
                  </Link>
                </div>
                <QuestionList
                  rows={preview.items.slice(0, 6).map((item) => ({ ...item, href: `${featuredHref}/${item.slug}` }))}
                />
              </div>
            )}
          </section>
        )}

        {plans.length > 0 && (
          <section className="stage mt-20 grid items-center gap-8 rounded-3xl p-8 md:p-12 lg:grid-cols-[1fr_auto]">
            <div>
              <h2 className="font-display text-3xl font-extrabold tracking-tight">Mở khóa toàn bộ đáp án</h2>
              <p className="mt-3 text-white/75">Trả một lần, không tự động trừ tiền.</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              {plans.map((plan, i) => (
                <Link
                  key={plan.id}
                  href="/phong-van/bang-gia"
                  className={`min-w-44 rounded-2xl p-5 transition hover:-translate-y-0.5 ${i === plans.length - 1 ? 'bg-sun text-onsun' : 'border border-white/25 hover:border-white/60'}`}
                >
                  <span className="block text-sm font-semibold">{plan.months} tháng</span>
                  <span className="mt-1 block font-display text-2xl font-extrabold">{formatPrice(plan.price)}</span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
