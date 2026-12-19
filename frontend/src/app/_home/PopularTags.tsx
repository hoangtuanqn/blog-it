import Link from 'next/link';
import type { Tag } from '@/lib/types';
import { SECTION_LABEL_CLASS } from './styles';

const MAX_VISIBLE_TAGS = 10;

export function PopularTags({ tags }: { tags: Tag[] }) {
  return (
    <section aria-label="Thẻ phổ biến">
      <h2 className={`${SECTION_LABEL_CLASS} text-muted`}>Thẻ phổ biến</h2>
      <div className="mt-4 flex flex-wrap gap-2">
        {tags.slice(0, MAX_VISIBLE_TAGS).map((t) => (
          <Link
            key={t.name}
            href={`/tag/${encodeURIComponent(t.name)}`}
            className="inline-flex min-h-11 md:min-h-0 items-center rounded-md border border-line px-2.5 py-1 text-[0.8125rem] hover:border-accent hover:text-accent transition"
          >
            {t.name}
          </Link>
        ))}
      </div>
      <Link
        href="/topics"
        className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-accent hover:underline"
      >
        Xem tất cả {tags.length} chủ đề →
      </Link>
    </section>
  );
}
