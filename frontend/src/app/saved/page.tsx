import type { Metadata } from "next";
import { SavedList } from "./SavedList";

export const metadata: Metadata = {
  title: "Bài để đọc sau",
  description: "Danh sách bài viết bạn đã lưu để đọc sau, chỉ lưu trên trình duyệt của bạn.",
  robots: { index: false, follow: false },
};

export default function SavedPage() {
  return (
    <main id="main" className="max-w-3xl mx-auto px-4 pb-20">
      <section className="pt-14 pb-8">
        <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-accent">Đã lưu</p>
        <h1 className="mt-3 font-display text-4xl md:text-5xl font-extrabold tracking-tight">Bài để đọc sau</h1>
        <p className="mt-3 text-muted">Danh sách này chỉ lưu trên trình duyệt của bạn, không cần đăng nhập.</p>
      </section>
      <SavedList />
    </main>
  );
}
