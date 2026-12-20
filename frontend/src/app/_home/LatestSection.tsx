import Link from 'next/link';
import { PostCard } from '@/components/post/PostCard';
import { categoryHref, categoryLabel } from '@/lib/format';
import type { CardPost, Category } from '@/lib/types';
import { LatestGrid } from './LatestGrid';

const WIDE_LAYOUT_MIN_POSTS = 3;

type Props = {
  posts: CardPost[];
  mobileExtra: CardPost[];
  categories: Category[];
  shown: string[];
  total: number;
};

export function LatestSection({ posts, mobileExtra, categories, shown, total }: Props) {
  return (
    <section aria-label="Bài mới nhất" className={posts.length ? undefined : 'sm:hidden'}>
      <div>
        <h2 className="font-display text-3xl font-extrabold tracking-tight">Mới nhất</h2>
        <p className="mt-1 text-sm text-muted">Bài viết mới nhất trên blog</p>
      </div>
      {categories.length > 0 && (
        <nav aria-label="Lọc theo chủ đề" className="mt-5 flex gap-2 overflow-x-auto pb-1">
          <Link
            href="/"
            aria-current="page"
            className="shrink-0 rounded-md px-3 py-1.5 text-sm font-medium transition bg-accent text-onacc"
          >
            Tất cả
          </Link>
          {categories.map((c) => (
            <Link
              key={c.name}
              href={categoryHref(c.name)}
              className="shrink-0 rounded-md px-3 py-1.5 text-sm font-medium transition border border-line text-muted hover:border-accent hover:text-accent"
            >
              {categoryLabel(c.name)} · {c.count}
            </Link>
          ))}
        </nav>
      )}
      <LatestGrid shown={shown} total={total}>
        {mobileExtra.map((p) => (
          <div key={p.href} className="sm:hidden">
            <PostCard post={p} />
          </div>
        ))}
        {posts.map((p, i) => (
          <PostCard
            key={p.href}
            post={p}
            variant={i === 0 && posts.length >= WIDE_LAYOUT_MIN_POSTS ? 'wide' : 'default'}
          />
        ))}
      </LatestGrid>
    </section>
  );
}
