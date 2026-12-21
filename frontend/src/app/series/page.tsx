import type { Metadata } from 'next';
import Link from 'next/link';
import { pageMetadata } from '@/lib/seo';

// chưa có API series: trang còn rỗng thì noindex. Khi có dữ liệu thật, đổi SERIES thành kết quả gọi API để tự index.
const SERIES: unknown[] = [];

export const metadata: Metadata = {
  ...pageMetadata({
    title: 'Series',
    description: 'Những chuỗi bài nối tiếp nhau về một chủ đề lập trình, kiến trúc hệ thống và DevOps trên Tuấn IT.',
    path: '/series',
  }),
  ...(SERIES.length === 0 && { robots: { index: false, follow: true } }),
};

export default function SeriesPage() {
  return (
    <main id="main" className="max-w-6xl mx-auto px-4 pb-20">
      <section className="pt-14 pb-10">
        <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-accent">Series</p>
        <h1 className="mt-3 font-display text-4xl md:text-5xl font-extrabold tracking-tight">
          Những chuỗi bài nối tiếp nhau
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-muted">
          Một chủ đề mình viết thành nhiều bài liền mạch. Đọc lần lượt hoặc nhảy tới phần bạn quan tâm.
        </p>
      </section>
      <div className="rounded-2xl border border-line bg-card p-10 text-center">
        <p className="font-display text-xl font-bold">Chưa có series nào</p>
        <p className="mt-2 text-muted">Mình đang chuẩn bị, bạn xem tạm các bài mới nhất nhé.</p>
        <Link
          href="/"
          className="mt-5 inline-flex min-h-11 items-center rounded-full bg-accent px-6 font-semibold text-onacc transition hover:opacity-90"
        >
          Về trang chủ
        </Link>
      </div>
    </main>
  );
}
