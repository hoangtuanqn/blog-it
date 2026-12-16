import Image from "next/image";
import Link from "next/link";
import type { CardPost } from "@/lib/types";

const titleLink =
  "after:absolute after:inset-0 bg-gradient-to-r from-accent to-accent bg-[length:0%_2px] bg-left-bottom bg-no-repeat transition-[background-size] duration-300 group-hover:bg-[length:100%_2px]";

function Thumb({ post, priority }: { post: CardPost; priority?: boolean }) {
  return (
    <div className="relative aspect-video overflow-hidden rounded-2xl bg-line ring-1 ring-line transition group-hover:ring-accent">
      <Image
        src={post.thumb}
        alt=""
        fill
        sizes="(min-width:1024px) 360px, (min-width:640px) 50vw, 100vw"
        priority={priority}
        className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
      />
      <span className="absolute left-3 top-3 rounded-md bg-bg/85 backdrop-blur px-2.5 py-1 font-mono text-xs font-bold uppercase tracking-wider text-accent">{post.category}</span>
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

/** variant "wide": chiếm 2 cột, ảnh trái / chữ phải (bài đầu trong lưới). */
export function PostCard({ post, variant = "default", priority }: { post: CardPost; variant?: "default" | "wide"; priority?: boolean }) {
  if (variant === "wide")
    return (
      <article className="group relative sm:col-span-2 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
        <div className="sm:w-1/2 shrink-0">
          <Thumb post={post} priority={priority} />
        </div>
        <div>
          <h3 className="text-xl md:text-2xl font-bold leading-snug">
            <Link href={post.href} className={titleLink}>
              {post.title}
            </Link>
          </h3>
          {post.desc && <p className="mt-2 text-muted leading-relaxed line-clamp-3 hidden sm:block">{post.desc}</p>}
          <div className="mt-3">
            <Meta post={post} />
          </div>
        </div>
      </article>
    );
  return (
    <article className="group relative flex flex-col">
      <Thumb post={post} priority={priority} />
      <h3 className="mt-4 text-lg font-bold leading-snug">
        <Link href={post.href} className={titleLink}>
          {post.title}
        </Link>
      </h3>
      <div className="mt-2">
        <Meta post={post} />
      </div>
    </article>
  );
}
