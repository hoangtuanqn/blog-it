import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";

export const metadata: Metadata = { title: "Không tìm thấy trang", robots: { index: false, follow: false } };

export default function NotFound() {
  return (
    <main id="main" className="max-w-6xl mx-auto px-4 py-24 text-center">
      <p className="font-mono text-sm font-bold tracking-[0.2em] text-accent">LỖI 404</p>
      <h1 className="mt-4 font-display text-5xl md:text-6xl font-extrabold tracking-tight">Không tìm thấy trang này</h1>
      <p className="mx-auto mt-4 max-w-md text-lg text-muted">Đường dẫn có thể đã đổi hoặc bài viết đã được gỡ. Thử tìm lại, hoặc quay về những chỗ dưới đây.</p>
      <Form role="search" action="/topics" className="mx-auto mt-8 max-w-md">
        <input type="search" name="q" placeholder="Tìm bài viết, chủ đề…" aria-label="Tìm kiếm" className="w-full rounded-full bg-card border border-line px-5 py-3 outline-none focus:border-accent" />
      </Form>
      <div className="mt-8 flex flex-wrap justify-center gap-3 text-sm font-semibold">
        <Link href="/" className="inline-flex min-h-11 items-center rounded-full bg-accent px-6 text-onacc transition hover:opacity-90">Về trang chủ</Link>
        <Link href="/topics" className="inline-flex min-h-11 items-center rounded-full border border-line px-6 transition hover:border-accent hover:text-accent">Tất cả chủ đề</Link>
        <Link href="/series" className="inline-flex min-h-11 items-center rounded-full border border-line px-6 transition hover:border-accent hover:text-accent">Series</Link>
      </div>
    </main>
  );
}
