import Link from 'next/link';
import { CARD_CLASS } from './styles';

const TOPICS = ['Backend', 'Frontend', 'DevOps', 'Database', 'System Design', 'AI', 'Career'];
const PILL_CLASS = 'rounded-md border border-line px-3 py-1.5 text-sm transition hover:border-accent hover:text-accent';

export function WritingCard() {
  return (
    <section className={CARD_CLASS}>
      <h2 className="font-display text-xl font-bold">Mình viết về gì</h2>
      <p className="mt-3 text-muted">
        Những bài ngắn, đi thẳng vào vấn đề, có ví dụ và code chạy được. Ưu tiên thứ mình đã tự làm và rút ra kinh
        nghiệm.
      </p>
      <div className="mt-5 flex flex-wrap gap-2">
        {TOPICS.map((t) => (
          <Link
            key={t}
            href={`/tag/${encodeURIComponent(t)}`}
            className={`inline-flex min-h-11 items-center ${PILL_CLASS}`}
          >
            {t}
          </Link>
        ))}
      </div>
      <h3 className="mt-8 font-semibold">Nguyên tắc khi viết</h3>
      <ul className="mt-3 space-y-2 text-muted list-disc pl-5 marker:text-accent">
        <li>Viết ngắn gọn, đi thẳng vào vấn đề.</li>
        <li>Có ví dụ cụ thể thay vì chỉ lý thuyết.</li>
        <li>Nói rõ khi nào không nên dùng.</li>
      </ul>
    </section>
  );
}
