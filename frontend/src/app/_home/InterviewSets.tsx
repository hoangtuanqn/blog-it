import Link from 'next/link';
import { getTopics } from '@/lib/interview';
import { setSubject } from '@/lib/setLabel';

const SHOWN = 12;

/** Các đề nhiều câu nhất, để trang chủ dẫn thẳng vào khu phỏng vấn. */
export async function InterviewSets() {
  // khu phỏng vấn lỗi thì chỉ mất mục này, trang chủ vẫn lên
  const topics = await getTopics().catch(() => undefined);
  const sets = (topics ?? [])
    .flatMap((topic) =>
      topic.sets.map((set) => ({
        ...set,
        label: setSubject(topics ?? [], topic.name, set.name),
        href: `/phong-van/${topic.slug}/${set.slug}`,
      })),
    )
    .sort((a, b) => b.total - a.total)
    .slice(0, SHOWN);
  if (!sets.length) return null;
  return (
    <section className="mt-16 border-t border-line pt-10" aria-labelledby="interview-sets">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="interview-sets" className="font-display text-xl font-bold">
          Câu hỏi phỏng vấn IT
        </h2>
        <Link href="/phong-van" className="text-sm font-semibold text-accent hover:underline">
          Xem tất cả đề
        </Link>
      </div>
      <ul className="mt-4 flex flex-wrap gap-2">
        {sets.map((set) => (
          <li key={set.href}>
            <Link
              href={set.href}
              className="flex min-h-11 items-center rounded-full border border-line px-4 text-sm font-semibold hover:border-accent hover:text-accent"
            >
              Phỏng vấn {set.label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
