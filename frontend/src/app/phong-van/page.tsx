import type { Metadata } from 'next';
import Link from 'next/link';
import { formatPrice, getPricing, getReview, getTopics } from '@/lib/interview';
import { pageMetadata } from '@/lib/seo';
import { DeleteData } from './_components/DeleteData';
import { HowToPractice } from './_components/HowToPractice';
import { Mascot } from './_components/Mascot';
import { SearchButton } from './_components/SearchButton';
import { TechIcon } from './_components/TechIcon';
import { TopicTabs } from './_components/TopicTabs';

export const metadata: Metadata = pageMetadata({
  title: 'Luyện phỏng vấn IT: câu hỏi kèm đáp án mẫu',
  description:
    'Câu hỏi phỏng vấn IT theo chủ đề và cấp độ Fresher, Junior, Mid, Senior, kèm đáp án mẫu, ý chính và lỗi thường gặp.',
  path: '/phong-van',
});

export default async function InterviewHome() {
  const [topics, { items: plans }, due] = await Promise.all([getTopics(), getPricing(), getReview()]);
  const tabs = topics
    .filter((topic) => topic.sets.length > 0)
    .sort((a, b) => b.sets.length - a.sets.length)
    .map((topic) => ({
      slug: topic.slug,
      name: topic.name,
      count: topic.sets.length,
      panel: (
        <ul className="mt-4 grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-4">
          {topic.sets.map((set) => (
            <li key={set.slug}>
              <Link
                href={`/phong-van/${topic.slug}/${set.slug}`}
                className="flex h-full items-center gap-2.5 rounded-xl border border-line bg-card p-2 transition hover:border-accent hover:bg-accent/5"
              >
                <TechIcon slug={set.slug} name={set.name} small />
                <span className="min-w-0">
                  <span className="line-clamp-2 text-sm font-semibold leading-snug">{set.name}</span>
                  <span className="block text-xs text-muted">{set.total} câu hỏi</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ),
    }));

  return (
    <main id="main" className="pb-24">
      <section className="stage">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 lg:grid-cols-[1fr_28rem] lg:py-20">
          <div className="min-w-0">
            <h1 className="font-display text-[2.6rem] font-extrabold leading-[1.15] tracking-tight text-balance md:text-6xl">
              Vào phỏng vấn với <span className="scribble text-sun">câu trả lời</span> đã tập trước
            </h1>
            <p className="mt-6 max-w-lg text-lg text-white/75">
              Đáp án mẫu, ý chính và lỗi thường gặp cho từng câu hỏi. Không cần đăng nhập để bắt đầu.
            </p>
            <div className="mt-8 max-w-lg text-fg">
              <SearchButton big />
            </div>
          </div>
          <HowToPractice />
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4">
        {due.length > 0 && (
          <Link
            href="/phong-van/on-tap"
            className="mt-8 flex items-center gap-4 rounded-2xl border border-sun bg-sun/10 p-4 transition hover:bg-sun/20"
          >
            <Mascot mood="idle" className="h-16 w-16 shrink-0" />
            <span className="min-w-0">
              <span className="block font-display text-lg font-bold">Hôm nay cần ôn {due.length} câu</span>
              <span className="block text-sm text-muted">Ôn đúng lúc thì nhớ lâu, bấm để bắt đầu.</span>
            </span>
          </Link>
        )}
        <Link
          href="/phong-van/phong-van-thu"
          className="stage mt-8 flex flex-wrap items-center gap-5 rounded-3xl p-5 transition hover:brightness-110 md:p-7"
        >
          <Mascot mood="sassy" className="h-28 w-28 shrink-0" />
          <span className="min-w-0 flex-1 basis-56">
            <span className="block font-display text-2xl font-extrabold">Dám phỏng vấn thử với Sếp Mướp không?</span>
            <span className="mt-1 block text-white/75">8 câu, có đồng hồ, trả lời bằng miệng, chấm thẳng tay.</span>
          </span>
          <span className="flex min-h-12 items-center rounded-full bg-sun px-7 font-bold text-onsun">Vào thử</span>
        </Link>
        {tabs.length === 0 && (
          <p className="mt-12 rounded-xl border border-line bg-card p-6 text-muted">
            Đề đang được chuẩn bị. Trong lúc chờ, bạn có thể{' '}
            <Link href="/" className="text-accent underline">
              đọc bài mới nhất
            </Link>
            .
          </p>
        )}

        {tabs.length > 0 && (
          <section className="pt-16">
            <h2 className="font-display text-3xl font-extrabold tracking-tight">Đề luyện</h2>
            <TopicTabs tabs={tabs} />
          </section>
        )}

        {plans.length > 0 && (
          <section className="mt-20 flex flex-wrap items-center justify-between gap-5 border-t border-line pt-8">
            <div>
              <h2 className="font-display text-2xl font-extrabold tracking-tight">Mở khóa toàn bộ đáp án</h2>
              <p className="mt-1 text-muted">Từ {formatPrice(plans[0].price)}, trả một lần, không tự động trừ tiền.</p>
            </div>
            <Link
              href="/phong-van/bang-gia"
              className="flex min-h-11 items-center rounded-full bg-accent px-7 font-semibold text-onacc hover:opacity-90"
            >
              Xem bảng giá
            </Link>
          </section>
        )}
        <DeleteData />
      </div>
    </main>
  );
}
