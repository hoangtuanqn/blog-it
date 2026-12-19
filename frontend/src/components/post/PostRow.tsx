import Image from 'next/image';
import Link from 'next/link';
import type { CardPost } from '@/lib/types';

export function PostRow({ post }: { post: CardPost }) {
  return (
    <article className="group relative flex rounded-[22px] border border-line bg-card p-2 transition-colors hover:border-accent">
      <Link href={post.href} className="flex w-full items-center gap-3">
        <span className="relative block aspect-video w-[38%] shrink-0 sm:w-[40%] overflow-hidden rounded-[14px] border border-line bg-line lg:w-[58%]">
          <Image
            src={post.thumb}
            alt=""
            fill
            sizes="(min-width:1024px) 260px, (min-width:640px) 300px, 140px"
            className="object-cover"
          />
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-1.5 py-1 pr-2">
          <span className="font-mono text-[0.625rem] font-semibold uppercase tracking-wider text-accent">
            {post.category}
          </span>
          <h3 className="line-clamp-2 text-sm font-bold leading-snug transition-colors group-hover:text-accent">
            {post.title}
          </h3>
          {post.desc && (
            <span className="line-clamp-2 text-xs leading-relaxed text-muted max-sm:hidden">{post.desc}</span>
          )}
          <time dateTime={post.dateIso} className="text-xs text-muted">
            {post.dateLabel}
          </time>
        </span>
      </Link>
    </article>
  );
}
