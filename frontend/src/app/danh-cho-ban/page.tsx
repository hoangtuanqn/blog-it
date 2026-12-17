import type { Metadata } from 'next';
import { ForYouFeed } from './ForYouFeed';

export const metadata: Metadata = { title: 'Dành cho bạn', robots: { index: false, follow: false } };

export default function ForYouPage() {
  return (
    <main id="main" className="max-w-6xl mx-auto px-4 pb-20">
      <section className="pt-14 pb-8">
        <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-accent">Cá nhân hóa</p>
        <h1 className="mt-3 font-display text-4xl md:text-5xl font-extrabold tracking-tight">Dành cho bạn</h1>
        <p className="mt-3 text-muted">
          Gợi ý theo các bài bạn đã đọc và đã lưu. Mình xếp theo chủ đề trùng nhau và độ mới, không dùng AI bên ngoài.
        </p>
      </section>
      <ForYouFeed />
    </main>
  );
}
