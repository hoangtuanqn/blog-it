import Image from 'next/image';
import Link from 'next/link';
import { Avatar } from '@/components/ui/Avatar';
import { AUTHOR } from '@/config/site';
import type { CardPost } from '@/lib/types';
import { SECTION_LABEL_CLASS } from './styles';

export function FeaturedPost({ post: main, hasSidePosts }: { post: CardPost; hasSidePosts: boolean }) {
  return (
    <article
      className={`group relative flex flex-col max-sm:rounded-3xl max-sm:border max-sm:border-line max-sm:p-3 col-span-full min-[480px]:col-span-2 ${hasSidePosts ? 'lg:row-span-2' : 'lg:col-span-4 lg:flex-row lg:gap-8'}`}
    >
      <div
        className={`relative aspect-video overflow-hidden rounded-3xl bg-line ring-1 ring-line transition group-hover:ring-accent ${hasSidePosts ? '' : 'lg:w-3/5 lg:shrink-0'}`}
      >
        <Image src={main.thumb} alt="" fill priority sizes="(min-width:1280px) 620px, 100vw" className="object-cover" />
        <span className="sm:hidden absolute left-3 top-3 rounded-md bg-bg/85 backdrop-blur px-2.5 py-1 font-mono text-xs font-bold uppercase tracking-wider text-accent">
          {main.category}
        </span>
      </div>
      <div className="mt-5 max-sm:px-2 max-sm:pb-1 lg:flex-1 lg:self-center">
        <p className={`${SECTION_LABEL_CLASS} text-accent`}>Nổi bật · {main.category}</p>
        <h2 className="mt-2 font-display text-2xl lg:text-[1.65rem] font-bold leading-[1.2] tracking-tight">
          <Link href={main.href} className="after:absolute after:inset-0 group-hover:text-accent transition-colors">
            {main.title}
          </Link>
        </h2>
        {main.desc && (
          <p className="mt-2.5 text-sm sm:text-base text-muted leading-relaxed line-clamp-3 sm:line-clamp-2">
            {main.desc}
          </p>
        )}
        <p className="mt-3 flex items-center gap-2 text-xs text-muted">
          <time dateTime={main.dateIso}>{main.dateLabel}</time>
          <span aria-hidden="true">•</span>
          <span>{main.minutes} phút đọc</span>
          <span className="ml-auto font-semibold text-accent">Đọc bài →</span>
        </p>
        <div className="sm:hidden mt-3 flex items-center gap-2 border-t border-line pt-3 text-sm font-medium">
          <Avatar className="w-8 h-8" />
          {AUTHOR.name}
        </div>
      </div>
    </article>
  );
}
