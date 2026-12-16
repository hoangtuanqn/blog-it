import type { Metadata } from "next";
import { AdminView } from "./AdminView";

export const metadata: Metadata = { title: "Quản trị bình luận", robots: { index: false, follow: false } };

export default function AdminPage() {
  return (
    <main id="main" className="max-w-3xl mx-auto px-4 pb-20">
      <section className="pt-14 pb-8">
        <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-accent">Quản trị</p>
        <h1 className="mt-3 font-display text-4xl md:text-5xl font-extrabold tracking-tight">Bình luận bị báo cáo</h1>
      </section>
      <AdminView />
    </main>
  );
}
