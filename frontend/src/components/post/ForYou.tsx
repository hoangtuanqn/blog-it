"use client";

import { useEffect, useState } from "react";
import { PostCard } from "@/components/post/PostCard";
import { useMe } from "@/lib/auth";
import { postToCard } from "@/lib/format";
import type { Post } from "@/lib/types";

/** "Dành cho bạn": chỉ hiện khi đã đăng nhập và có gợi ý theo lịch sử đọc. */
export function ForYou() {
  const me = useMe();
  const [posts, setPosts] = useState<Post[]>([]);
  useEffect(() => {
    if (!me) return;
    fetch("/api/me/for-you?limit=3", { credentials: "same-origin" })
      .then((r) => r.json())
      .then((d) => d.personalized && setPosts(d.items))
      .catch(() => {});
  }, [me]);
  if (!posts.length) return null;
  return (
    <section aria-label="Dành cho bạn" className="mb-16">
      <h2 className="font-display text-3xl font-extrabold tracking-tight">Dành cho bạn</h2>
      <p className="mt-1 text-sm text-muted">Gợi ý theo các bài bạn đã đọc và lưu.</p>
      <div className="mt-6 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((p) => <PostCard key={p.id} post={postToCard(p)} variant="default" />)}
      </div>
    </section>
  );
}
