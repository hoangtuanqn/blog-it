import { PostCard } from "@/components/post/PostCard";
import type { CardPost } from "@/lib/types";

export function RelatedPosts({ posts }: { posts: CardPost[] }) {
  if (!posts.length) return null;
  return (
    <section className="mt-16 border-t border-line pt-10" aria-labelledby="rel">
      <h2 id="rel" className="font-display text-2xl font-extrabold tracking-tight">
        Bài viết liên quan
      </h2>
      <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
        {posts.map((p) => (
          <PostCard key={p.href} post={p} />
        ))}
      </div>
    </section>
  );
}
