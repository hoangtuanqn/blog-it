import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { getSeriesList } from '@/lib/api';
import { publicPath } from '@/lib/format';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const items = await getSeriesList();
  const base = pageMetadata({
    title: 'Series bài viết kỹ thuật',
    description:
      'Những chuỗi bài nối tiếp nhau về một chủ đề lập trình, AI, kiến trúc hệ thống và DevOps trên Tuấn IT.',
    path: '/series',
  });
  return items.length === 0 ? { ...base, robots: { index: false, follow: true } } : base;
}

export default async function SeriesPage() {
  const items = await getSeriesList();

  return (
    <main id="main" className="max-w-6xl mx-auto px-4 pb-20">
      <section className="pt-14 pb-10">
        <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-accent">Series</p>
        <h1 className="mt-3 font-display text-4xl md:text-5xl font-extrabold tracking-tight text-pretty">
          Những chuỗi bài nối tiếp nhau
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-muted">
          Một chủ đề mình viết thành nhiều bài liền mạch. Đọc lần lượt hoặc nhảy tới phần bạn quan tâm.
        </p>
      </section>

      {items.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((series, index) => {
            const totalLabel =
              series.planned_count > series.post_count
                ? `${series.post_count}/${series.planned_count} bài đã đăng`
                : `${series.post_count} bài viết`;

            return (
              <article
                key={series.slug}
                className="group min-w-0 flex flex-col overflow-hidden rounded-2xl border border-line bg-card transition hover:border-accent"
              >
                <Link
                  href={`/series/${series.slug}`}
                  className="flex flex-1 flex-col focus-visible:rounded-2xl focus-visible:-outline-offset-2"
                >
                  {series.thumbnail && (
                    <div className="relative aspect-video overflow-hidden bg-line">
                      <Image
                        src={publicPath(series.thumbnail)}
                        alt={series.title}
                        fill
                        priority={index === 0}
                        sizes="(min-width:1024px) 360px, (min-width:640px) 50vw, 100vw"
                        className="object-cover transition duration-300 group-hover:scale-[1.02]"
                      />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-5">
                    <p className="font-mono text-xs font-bold uppercase tracking-wider text-accent">{totalLabel}</p>
                    <h2 className="mt-2 font-display text-xl font-bold leading-snug text-pretty group-hover:text-accent">
                      {series.title}
                    </h2>
                    <p className="mt-2 line-clamp-3 text-[13px] leading-relaxed text-muted">{series.description}</p>
                  </div>
                </Link>
              </article>
            );
          })}
        </div>
      ) : (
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
      )}
    </main>
  );
}
