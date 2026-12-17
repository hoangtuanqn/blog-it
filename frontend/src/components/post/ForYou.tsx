'use client';

import { PostCard } from '@/components/post/PostCard';
import { PAGE_SIZE } from '@/config/constants';
import { useForYou } from '@/hooks/useForYou';
import { useMe } from '@/hooks/useMe';
import { postToCard } from '@/lib/format';

export function ForYou() {
  const me = useMe();
  const { data } = useForYou(PAGE_SIZE.forYouWidget, !!me);
  const posts = data?.personalized ? data.items : [];
  if (!posts.length) return null;
  return (
    <section aria-label="Dành cho bạn" className="mb-16">
      <h2 className="font-display text-3xl font-extrabold tracking-tight">Dành cho bạn</h2>
      <p className="mt-1 text-sm text-muted">Gợi ý theo các bài bạn đã đọc và lưu.</p>
      <div className="mt-6 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((p) => (
          <PostCard key={p.id} post={postToCard(p)} variant="default" />
        ))}
      </div>
    </section>
  );
}
