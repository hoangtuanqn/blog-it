import type { Metadata } from "next";
import Link from "next/link";
import { getTags } from "@/lib/api";
import { pageMetadata } from "@/lib/seo";
import { TopicList } from "./TopicList";

export const metadata: Metadata = pageMetadata({
  title: "Tất cả chủ đề",
  description: "Danh sách các chủ đề lập trình, kiến trúc hệ thống, DevOps trên Tuấn IT. Gõ để lọc nhanh hoặc nhảy tới chữ cái.",
  path: "/topics",
});

export default async function TopicsPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const [{ q }, topics] = await Promise.all([searchParams, getTags()]);
  return (
    <main id="main" className="max-w-6xl mx-auto px-4 pt-12 pb-20">
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href="/" className="hover:text-fg">Blog</Link> / <span className="text-fg">Chủ đề</span>
      </nav>
      <h1 className="mt-4 font-display text-4xl md:text-5xl font-extrabold tracking-tight">Tất cả chủ đề</h1>
      <TopicList key={q} topics={topics} initialQ={q} />
    </main>
  );
}
