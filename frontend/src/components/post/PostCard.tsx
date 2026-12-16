import Image from "next/image";
import Link from "next/link";
import type { CardPost } from "@/lib/types";

const titleLink =
  "after:absolute after:inset-0 bg-gradient-to-r from-accent to-accent bg-[length:0%_2px] bg-left-bottom bg-no-repeat transition-[background-size] duration-300 group-hover:bg-[length:100%_2px]";

function Thumb({ post, priority, badge = true }: { post: CardPost; priority?: boolean; badge?: boolean }) {
  return (
    <div className="relative aspect-video overflow-hidden rounded-2xl bg-line ring-1 ring-line transition group-hover:ring-accent">
      <Image
        src={post.thumb}
        alt=""
        fill
        sizes="(min-width:1024px) 360px, (min-width:640px) 50vw, 100vw"
        priority={priority}
        className="object-cover"
      />
      {badge && <span className="absolute left-3 top-3 rounded-md bg-bg/85 backdrop-blur px-2.5 py-1 font-mono text-xs font-bold uppercase tracking-wider text-accent">{post.category}</span>}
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
export function PostCard({ post, variant = "default", priority, showDesc }: { post: CardPost; variant?: "default" | "wide"; priority?: boolean; showDesc?: boolean }) {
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
  // showDesc (lưới trang chủ): mobile xếp ngang, ảnh nhỏ trái / chữ phải
  const row = showDesc ? "max-sm:flex-row max-sm:gap-2.5 max-sm:rounded-2xl max-sm:border max-sm:border-line max-sm:p-2.5" : "";
  return (
    <article className={`group relative flex flex-col ${row}`}>
      <div className={showDesc ? "max-sm:w-[130px] min-[480px]:max-sm:w-[45%] max-sm:shrink-0 max-sm:self-start" : ""}>
        <Thumb post={post} priority={priority} badge={!showDesc} />
      </div>
      <div className="min-w-0">
        {showDesc && <p className="mt-3 max-sm:hidden font-mono text-[11px] font-bold uppercase tracking-wider text-accent">{post.category}</p>}
        <h3 className={`${showDesc ? "mt-1 max-sm:mt-0" : "mt-4"} text-lg max-sm:text-sm max-sm:line-clamp-3 font-bold leading-snug`}>
          <Link href={post.href} className={titleLink}>
            {post.title}
          </Link>
        </h3>
        {showDesc && post.desc && <p className="mt-1.5 text-sm text-muted leading-relaxed line-clamp-2 max-sm:hidden">{post.desc}</p>}
        <div className="mt-2">
          <Meta post={post} />
        </div>
      </div>
    </article>
  );
}
