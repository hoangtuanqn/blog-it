"use client";

import { useEffect, useState } from "react";
import { PostCard } from "@/components/post/PostCard";
import { Gate } from "@/components/ui/Gate";
import { CardsSkeleton } from "@/components/ui/Skeleton";
import { api } from "@/lib/auth";
import { postToCard } from "@/lib/format";
import type { Post } from "@/lib/types";

function Feed() {
  const [data, setData] = useState<{ items: Post[]; personalized: boolean } | null>(null);
  useEffect(() => { api<{ items: Post[]; personalized: boolean }>("/api/me/for-you?limit=12").then(setData).catch(() => setData({ items: [], personalized: false })); }, []);
  if (!data) return <CardsSkeleton />;
  return (
    <>
      {!data.personalized && <p className="mb-6 rounded-xl border border-line bg-card px-4 py-3 text-sm text-muted">Bạn chưa có lịch sử đọc nên đây là các bài mới nhất. Đọc hoặc lưu vài bài, gợi ý sẽ khớp với bạn hơn.</p>}
      {data.items.length === 0 && <p className="text-muted">Bạn đã đọc hết các bài hiện có. Quay lại khi có bài mới nhé.</p>}
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {data.items.map((p) => <PostCard key={p.id} post={postToCard(p)} variant="default" />)}
      </div>
    </>
  );
}

export function ForYouFeed() {
  return <Gate>{() => <Feed />}</Gate>;
}
