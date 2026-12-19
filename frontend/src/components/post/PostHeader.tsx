import Link from 'next/link';
import { Avatar } from '@/components/ui/Avatar';
import { CategorySwitcher } from '@/components/post/CategorySwitcher';
import { SaveButton } from '@/components/post/SaveButton';
import { ShareLinks } from '@/components/post/ShareLinks';
import { AUTHOR } from '@/config/site';
import { getCategories } from '@/lib/api';
import { categoryHref, categoryLabel, fmtDate, fmtIsoDate, fmtWeekday } from '@/lib/format';
import { absUrl } from '@/lib/seo';
import type { Post } from '@/lib/types';

export async function PostHeader({ post }: { post: Post }) {
  const categories = await getCategories();
  const category = categoryLabel(post.category);
  const published = fmtIsoDate(post.created_at);
  const updated = fmtIsoDate(post.updated_at);
  const lede = post.lede || post.meta_description;

  return (
    <section className="lg:mb-6">
      <div className="flex flex-wrap items-center justify-between gap-x-4">
        <nav aria-label="Breadcrumb" className="relative text-sm font-semibold">
          <ol className="flex items-center gap-1">
            <li className="lg:hidden">
              <Link
                href="/"
                aria-label="Trang chủ"
                className="-ml-2 grid h-11 w-8 place-items-center text-muted hover:text-fg"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 3 2 12h3v8h5v-6h4v6h5v-8h3z" />
                </svg>
              </Link>
            </li>
            <li aria-hidden="true" className="text-muted lg:hidden">
              /
            </li>
            <li>
              <Link
                href={categoryHref(post.category)}
                className="inline-flex min-h-11 items-center px-1 text-accent lg:px-0 lg:font-bold lg:uppercase lg:tracking-wide lg:hover:underline"
              >
                {category}
              </Link>
            </li>
            <li className="lg:hidden">
              <CategorySwitcher current={post.category} categories={categories} />
            </li>
          </ol>
        </nav>
        <p className="text-sm text-muted">
          {fmtWeekday(post.created_at)}, <time dateTime={published}>{fmtDate(post.created_at)}</time>
          {updated !== published && (
            <>
              {' '}
              · cập nhật <time dateTime={updated}>{fmtDate(post.updated_at)}</time>
            </>
          )}
          <span className="lg:hidden"> · {post.read_minutes} phút đọc</span>
        </p>
      </div>
      <header className="mt-2">
        <h1 className="font-display text-3xl md:text-[2.6rem] font-extrabold leading-[1.2] tracking-tight text-pretty">
          {post.title}
        </h1>
        <p className="mt-4 max-w-3xl text-lg text-muted">{lede}</p>
        <div className="mt-5 border-b border-line pb-5">
          <Link href="/about" className="group flex items-center gap-3 text-sm">
            <Avatar className="h-11 w-11" />
            <span>
              <span className="block font-semibold group-hover:text-accent lg:text-base lg:text-accent">
                {post.author || AUTHOR.name}
              </span>
              <span className="block text-xs text-accent group-hover:underline lg:hidden">Xem thêm về tác giả</span>
            </span>
            <span className="ml-auto hidden items-center gap-2 text-accent lg:flex">
              <span aria-hidden="true">→</span>
              <span className="underline">Xem thêm về tác giả</span>
            </span>
          </Link>
        </div>
        <div className="mt-5 flex flex-wrap gap-2 max-lg:hidden" role="group" aria-label="Chia sẻ và lưu bài viết">
          <ShareLinks url={absUrl(`/${post.slug}`)} />
          <SaveButton item={{ id: post.slug, title: post.title, url: `/${post.slug}`, cat: category }} />
        </div>
      </header>
    </section>
  );
}
