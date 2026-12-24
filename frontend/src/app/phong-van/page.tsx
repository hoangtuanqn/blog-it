import type { Metadata } from 'next';
import Link from 'next/link';
import { formatPrice, getPricing, getReview, getTopics, lastFreeDay } from '@/lib/interview';
import { pageMetadata } from '@/lib/seo';
import { DeleteData } from './_components/DeleteData';
import { HowToPractice } from './_components/HowToPractice';
import { Mascot } from './_components/Mascot';
import { SearchButton } from './_components/SearchButton';
import { TechLogo } from './_components/TechLogo';
import { TopicTabs } from './_components/TopicTabs';

export async function generateMetadata(): Promise<Metadata> {
  const metadata = pageMetadata({
    title: 'Luyện phỏng vấn IT: câu hỏi kèm đáp án mẫu',
    description:
      'Câu hỏi phỏng vấn IT theo chủ đề và cấp độ Fresher, Junior, Mid, Senior, kèm đáp án mẫu, ý chính và lỗi thường gặp.',
    path: '/phong-van',
  });
  // chưa có đề nào thì trang chỉ là lời "đang chuẩn bị"
  return (await getTopics()).length ? metadata : { ...metadata, robots: { index: false, follow: true } };
}

export default async function InterviewHome() {
  const [topics, { items: plans, freeUntil }, due] = await Promise.all([getTopics(), getPricing(), getReview()]);
  const sets = topics.flatMap((topic) => topic.sets);
  const questions = sets.reduce((sum, set) => sum + set.total, 0);
  const tabs = topics
    .filter((topic) => topic.sets.length > 0)
    .sort((a, b) => b.sets.length - a.sets.length)
    .map((topic) => ({
      slug: topic.slug,
      name: topic.name,
      count: topic.sets.length,
      panel: (
        <ul className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
          {topic.sets.map((set) => (
            <li key={set.slug}>
              <Link
                href={`/phong-van/${topic.slug}/${set.slug}`}
                className="group flex h-full min-h-16 items-center gap-3 rounded-2xl border border-line bg-bg p-3 transition hover:-translate-y-0.5 hover:border-accent hover:shadow-lg hover:shadow-black/5 motion-reduce:hover:translate-y-0"
              >
                <TechLogo slug={set.slug} name={set.name} small />
                <span className="min-w-0">
                  <span className="line-clamp-2 text-sm leading-snug font-semibold group-hover:text-accent">
                    {set.name}
                  </span>
                  <span className="block text-xs text-muted tabular-nums">{set.total} câu</span>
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
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 lg:grid-cols-[1fr_28rem] lg:py-20">
          <div className="min-w-0">
            <h1 className="font-display text-[2.5rem] leading-[1.15] font-extrabold tracking-tight text-balance md:text-6xl">
              Vào phỏng vấn với <span className="scribble text-sun">câu trả lời</span> đã tập trước
            </h1>
            <p className="mt-6 max-w-lg text-lg text-white/75">
              {questions.toLocaleString('vi-VN')} câu hỏi có đáp án mẫu, ý chính và lỗi thường gặp. Không cần đăng nhập
              để bắt đầu.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/phong-van/phong-van-thu"
                className="flex min-h-12 items-center rounded-full bg-sun px-7 font-bold text-onsun shadow-lg shadow-black/20 hover:opacity-90"
              >
                Phỏng vấn thử bằng giọng nói ({freeUntil ? `miễn phí đến ${lastFreeDay(freeUntil)}` : 'VIP'})
              </Link>
              <a
                href="#de-luyen"
                className="flex min-h-12 items-center rounded-full border border-white/25 px-6 font-semibold hover:border-sun"
              >
                Xem {sets.length} đề luyện
              </a>
            </div>
            <div className="mt-4 max-w-lg text-fg">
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
          <section id="de-luyen" className="pt-14">
            <h2 className="font-display text-3xl font-extrabold tracking-tight">Đề luyện</h2>
            <TopicTabs tabs={tabs} />
          </section>
        )}

        {plans.length > 0 && (
          <section className="stage mt-16 flex flex-wrap items-center justify-between gap-5 rounded-3xl p-6 md:p-8">
            <div>
              <h2 className="font-display text-2xl font-extrabold tracking-tight">Mở khóa toàn bộ đáp án</h2>
              <p className="mt-1 text-white/75">
                Từ {formatPrice(plans[0].price)}, trả một lần, không tự động trừ tiền.
              </p>
            </div>
            <Link
              href="/phong-van/bang-gia"
              className="flex min-h-12 items-center rounded-full bg-sun px-7 font-bold text-onsun hover:opacity-90"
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
