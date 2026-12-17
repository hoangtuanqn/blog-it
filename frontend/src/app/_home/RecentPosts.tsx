import Link from 'next/link';
import type { CardPost } from '@/lib/types';
import { SECTION_LABEL_CLASS } from './styles';

export function RecentPosts({ posts }: { posts: CardPost[] }) {
  return (
    <section aria-label="Bài mới đăng">
      <h2 className={`${SECTION_LABEL_CLASS} text-muted`}>Bài mới đăng</h2>
      <ol className="mt-4 space-y-5">
        {posts.map((p, i) => (
          <li key={p.href} className="group relative flex gap-3">
            <span className="font-display text-2xl font-bold text-accent/60 leading-none w-7 shrink-0">
              {String(i + 1).padStart(2, '0')}
            </span>
            <div>
              <h3 className="text-sm font-semibold leading-snug group-hover:text-accent transition-colors">
                <Link href={p.href} className="after:absolute after:inset-0">
                  {p.title}
                </Link>
              </h3>
              <p className="mt-1 text-xs text-muted">
                {p.category} · {p.minutes} phút đọc
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
