import type { Metadata } from 'next';
import Link from 'next/link';
import { getTopics } from '@/lib/interview';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Luyện phỏng vấn IT: câu hỏi kèm đáp án mẫu',
  description:
    'Câu hỏi phỏng vấn IT theo chủ đề và cấp độ Fresher, Junior, Mid, Senior, kèm đáp án mẫu, ý chính và lỗi thường gặp.',
  path: '/phong-van',
});

export default async function InterviewHome() {
  const topics = await getTopics();
  return (
    <main id="main" className="max-w-5xl mx-auto px-4 pb-24">
      <section className="pt-14 pb-8">
        <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-accent">Luyện phỏng vấn</p>
        <h1 className="mt-3 font-display text-4xl md:text-5xl font-extrabold tracking-tight">
          Tự trả lời trước, rồi xem đáp án
        </h1>
        <p className="mt-3 max-w-2xl text-muted">
          Chọn một đề, lọc theo cấp độ bạn đang ứng tuyển và luyện từng câu. Mỗi đề có sẵn 20% số câu mở miễn phí.
        </p>
        <Link href="/phong-van/bang-gia" className="mt-4 inline-block py-2 font-semibold text-accent hover:underline">
          Xem các gói VIP →
        </Link>
      </section>
      {topics.length === 0 && (
        <p className="rounded-xl border border-line bg-card p-6 text-muted">
          Đề đang được chuẩn bị. Trong lúc chờ, bạn có thể{' '}
          <Link href="/" className="text-accent underline">
            đọc bài mới nhất
          </Link>
          .
        </p>
      )}
      {topics.map((topic) => (
        <section key={topic.slug} id={topic.slug} className="mt-8">
          <h2 className="font-display text-2xl font-bold">{topic.name}</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {topic.sets.map((set) => (
              <li key={set.slug}>
                <Link
                  href={`/phong-van/${topic.slug}/${set.slug}`}
                  className="block h-full rounded-2xl border border-line bg-card p-5 transition hover:border-accent hover:-translate-y-0.5"
                >
                  <span className="block font-display text-lg font-bold">{set.name}</span>
                  <span className="mt-2 block text-sm text-muted">
                    {set.total} câu hỏi · {set.free} câu miễn phí
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
