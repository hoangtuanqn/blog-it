'use client';

import { PostCard } from '@/components/post/PostCard';
import { Gate } from '@/components/ui/Gate';
import { CardsSkeleton } from '@/components/ui/Skeleton';
import { PAGE_SIZE } from '@/config/constants';
import { useForYou } from '@/hooks/useForYou';
import { postToCard } from '@/lib/format';

function Feed() {
  const { data: result, isPending } = useForYou(PAGE_SIZE.forYouFeed);
  if (isPending) return <CardsSkeleton />;
  const data = result ?? { items: [], personalized: false };
  return (
    <>
      {!data.personalized && (
        <p className="mb-6 rounded-xl border border-line bg-card px-4 py-3 text-sm text-muted">
          Bạn chưa có lịch sử đọc nên đây là các bài mới nhất. Đọc hoặc lưu vài bài, gợi ý sẽ khớp với bạn hơn.
        </p>
      )}
      {data.items.length === 0 && (
        <p className="text-muted">Bạn đã đọc hết các bài hiện có. Quay lại khi có bài mới nhé.</p>
      )}
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {data.items.map((p) => (
          <PostCard key={p.id} post={postToCard(p)} variant="default" />
        ))}
      </div>
    </>
  );
}

export function ForYouFeed() {
  return <Gate>{() => <Feed />}</Gate>;
}
