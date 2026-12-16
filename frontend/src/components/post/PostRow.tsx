import Image from "next/image";
import Link from "next/link";
import type { CardPost } from "@/lib/types";

/** Hàng gọn trong khối "Bài nổi bật khác": ảnh nhỏ bên trái, chuyên mục + tiêu đề + ngày bên phải. */
export function PostRow({ post }: { post: CardPost }) {
  return (
    <article className="group relative flex gap-4 p-4 hover:bg-card transition">
      <div className="relative w-32 sm:w-44 shrink-0 aspect-video overflow-hidden rounded-lg bg-line">
        <Image src={post.thumb} alt="" fill sizes="176px" className="object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
      </div>
      <div className="min-w-0 flex flex-col justify-center">
        <p className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">{post.category}</p>
        <h3 className="mt-1 font-semibold leading-snug line-clamp-2">
          <Link href={post.href} className="after:absolute after:inset-0 group-hover:text-accent transition-colors">
            {post.title}
          </Link>
        </h3>
        <p className="mt-1.5 text-xs text-muted">
          <time dateTime={post.dateIso}>{post.dateLabel}</time> · {post.minutes} phút đọc
        </p>
      </div>
    </article>
  );
}
