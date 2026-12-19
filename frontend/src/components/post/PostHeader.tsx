import Link from 'next/link';
import { Avatar } from '@/components/ui/Avatar';
import { SaveButton } from '@/components/post/SaveButton';
import { ShareLinks } from '@/components/post/ShareLinks';
import { AUTHOR } from '@/config/site';
import { categoryHref, categoryLabel, fmtDate, fmtIsoDate } from '@/lib/format';
import { absUrl } from '@/lib/seo';
import type { Post } from '@/lib/types';

export function PostHeader({ post }: { post: Post }) {
  const category = categoryLabel(post.category);
  const published = fmtIsoDate(post.created_at);
  const updated = fmtIsoDate(post.updated_at);
  const lede = post.lede || post.meta_description;

  return (
    <section className="mb-6">
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <Link href="/" className="hover:text-fg">
              Blog
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href={categoryHref(post.category)} className="inline-flex min-h-11 items-center hover:text-fg">
              {category}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="text-fg truncate max-w-[16rem] sm:max-w-none" aria-current="page">
            {post.title}
          </li>
        </ol>
      </nav>
      <header className="mt-3">
        <Link
          href={categoryHref(post.category)}
          className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-accent hover:underline"
        >
          {category}
        </Link>
        <h1 className="mt-3 font-display text-3xl md:text-[2.6rem] font-extrabold leading-[1.2] tracking-tight text-pretty">
          {post.title}
        </h1>
        <p className="mt-4 max-w-3xl text-lg text-muted">{lede}</p>
        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3 text-sm">
          <Link href="/about" className="flex items-center gap-2 font-semibold hover:text-accent">
            <Avatar />
            <span>{post.author || AUTHOR.name}</span>
          </Link>
          <span className="text-muted">
            <time dateTime={published}>{fmtDate(post.created_at)}</time> · cập nhật{' '}
            <time dateTime={updated}>{fmtDate(post.updated_at)}</time>
          </span>
          <span className="text-muted">{post.read_minutes} phút đọc</span>
        </div>
        <div
          className="mt-6 flex flex-wrap gap-2 border-t border-line pt-6 max-lg:hidden"
          role="group"
          aria-label="Chia sẻ và lưu bài viết"
        >
          <ShareLinks url={absUrl(`/${post.slug}`)} />
          <SaveButton item={{ id: post.slug, title: post.title, url: `/${post.slug}`, cat: category }} />
        </div>
      </header>
    </section>
  );
}
