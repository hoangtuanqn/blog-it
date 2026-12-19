import Image from 'next/image';
import Link from 'next/link';
import type { CardPost } from '@/lib/types';

const TITLE_LINK_CLASS =
  'after:absolute after:inset-0 bg-gradient-to-r from-accent to-accent bg-[length:0%_2px] bg-left-bottom bg-no-repeat transition-[background-size] duration-300 group-hover:bg-[length:100%_2px]';

const THUMB_SIZES = '(min-width:1024px) 360px, (min-width:640px) 50vw, 100vw';
const WIDE_THUMB_SIZES = '(min-width:1024px) 450px, (min-width:640px) 60vw, 100vw';

type ThumbProps = { post: CardPost; priority?: boolean; hasBadge?: boolean; sizes?: string };

function Thumb({ post, priority, hasBadge = true, sizes = THUMB_SIZES }: ThumbProps) {
  return (
    <div className="relative aspect-video overflow-hidden rounded-2xl bg-line ring-1 ring-line transition group-hover:ring-accent">
      <Image src={post.thumb} alt="" fill sizes={sizes} priority={priority} className="object-cover" />
      {hasBadge && (
        <span className="absolute left-3 top-3 rounded-md bg-bg/85 backdrop-blur px-2.5 py-1 font-mono text-xs font-bold uppercase tracking-wider text-accent">
          {post.category}
        </span>
      )}
    </div>
  );
}

function Meta({ post }: { post: CardPost }) {
  return (
    <p className="text-xs text-muted">
      <time dateTime={post.dateIso}>{post.dateLabel}</time>
      <span className="mx-1.5">•</span>
      {post.minutes} phút đọc
    </p>
  );
}

type CardProps = { post: CardPost; priority?: boolean };

function WideCard({ post, priority }: CardProps) {
  return (
    <article className="group relative sm:col-span-2 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
      <div className="sm:w-3/5 shrink-0">
        <Thumb post={post} priority={priority} sizes={WIDE_THUMB_SIZES} />
      </div>
      <div>
        <h3 className="text-xl font-bold leading-snug">
          <Link href={post.href} className={TITLE_LINK_CLASS}>
            {post.title}
          </Link>
        </h3>
        {post.desc && (
          <p className="mt-2 text-sm text-muted leading-relaxed line-clamp-2 hidden xl:block">{post.desc}</p>
        )}
        <div className="mt-3">
          <Meta post={post} />
        </div>
      </div>
    </article>
  );
}

function DefaultCard({ post, priority, showDesc }: CardProps & { showDesc?: boolean }) {
  const rowLayoutClass = showDesc
    ? 'max-sm:flex-row max-sm:gap-2.5 max-sm:rounded-2xl max-sm:border max-sm:border-line max-sm:p-2.5'
    : '';
  return (
    <article className={`group relative flex flex-col ${rowLayoutClass}`}>
      <div className={showDesc ? 'max-sm:w-[130px] min-[480px]:max-sm:w-[45%] max-sm:shrink-0 max-sm:self-start' : ''}>
        <Thumb post={post} priority={priority} hasBadge={!showDesc} />
      </div>
      <div className="min-w-0">
        {showDesc && (
          <p className="mt-3 max-sm:hidden font-mono text-[0.6875rem] font-bold uppercase tracking-wider text-accent">
            {post.category}
          </p>
        )}
        <h3
          className={`${showDesc ? 'mt-1 max-sm:mt-0' : 'mt-4'} text-lg max-sm:text-sm max-sm:line-clamp-3 font-bold leading-snug`}
        >
          <Link href={post.href} className={TITLE_LINK_CLASS}>
            {post.title}
          </Link>
        </h3>
        {showDesc && post.desc && (
          <p className="mt-1.5 text-sm text-muted leading-relaxed line-clamp-2 max-sm:hidden">{post.desc}</p>
        )}
        <div className="mt-2">
          <Meta post={post} />
        </div>
      </div>
    </article>
  );
}

type PostCardProps = CardProps & { variant?: 'default' | 'wide'; showDesc?: boolean };

export function PostCard({ post, variant = 'default', priority, showDesc }: PostCardProps) {
  if (variant === 'wide') return <WideCard post={post} priority={priority} />;
  return <DefaultCard post={post} priority={priority} showDesc={showDesc} />;
}
