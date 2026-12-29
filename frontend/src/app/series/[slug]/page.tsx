import { cache } from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getSeries } from '@/lib/api';
import { fmtDate, fmtIsoDate, publicPath } from '@/lib/format';
import { pageMetadata } from '@/lib/seo';

type Props = { params: Promise<{ slug: string }> };

const loadSeries = cache(getSeries);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const series = await loadSeries(slug);
  if (!series) return {};

  const ogImage = series.thumbnail ? series.thumbnail.replace(/\.avif$/i, '.png') : undefined;
  const base = pageMetadata({
    title: `${series.title} – Series`,
    description: series.description,
    path: `/series/${series.slug}`,
    image: ogImage,
  });
  return series.posts.length === 0 ? { ...base, robots: { index: false, follow: true } } : base;
}

export default async function SeriesDetailPage({ params }: Props) {
  const { slug } = await params;
  const series = await loadSeries(slug);
  if (!series) notFound();

  const publishedCount = series.posts.length;
  const progressText =
    series.planned_count > publishedCount
      ? `Đã đăng ${publishedCount}/${series.planned_count} bài`
      : `${publishedCount} bài viết`;

  return (
    <main id="main" className="max-w-4xl mx-auto px-4 pb-20">
      <nav aria-label="Breadcrumb" className="pt-8 text-sm text-muted">
        <Link href="/" className="hover:text-fg">
          Blog
        </Link>{' '}
        /{' '}
        <Link href="/series" className="hover:text-fg">
          Series
        </Link>
      </nav>

      <section className="pt-6 pb-8 border-b border-line">
        <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-accent">Series · {progressText}</p>
        <h1 className="mt-3 font-display text-3xl md:text-4xl font-extrabold leading-tight tracking-tight text-pretty">
          {series.title}
        </h1>
        <p className="mt-4 text-base md:text-lg leading-relaxed text-muted">{series.description}</p>
      </section>

      {series.posts.length > 0 ? (
        <ol className="mt-8 space-y-5">
          {series.posts.map((post, index) => {
            const partNum = String(post.position).padStart(2, '0');
            const excerpt = post.lede || post.meta_description;

            return (
              <li key={post.slug}>
                <article className="group min-w-0 rounded-2xl border border-line bg-card transition hover:border-accent">
                  <Link
                    href={`/${post.slug}`}
                    className="grid grid-cols-1 sm:grid-cols-[15rem_minmax(0,1fr)] gap-5 p-4 sm:p-5 items-center"
                  >
                    {post.thumbnail && (
                      <div className="relative aspect-video overflow-hidden rounded-xl bg-line">
                        <Image
                          src={publicPath(post.thumbnail)}
                          alt={post.title}
                          fill
                          priority={index === 0}
                          sizes="(min-width:640px) 240px, 100vw"
                          className="object-cover transition duration-300 group-hover:scale-[1.02]"
                        />
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                        <span className="font-mono font-bold uppercase tracking-wider text-accent">Bài {partNum}</span>
                        <span>·</span>
                        <time dateTime={fmtIsoDate(post.created_at)}>{fmtDate(post.created_at)}</time>
                        <span>·</span>
                        <span>{post.read_minutes} phút đọc</span>
                      </div>
                      <h2 className="mt-2 font-display text-xl font-bold leading-snug text-pretty group-hover:text-accent">
                        {post.title}
                      </h2>
                      {excerpt && <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-muted">{excerpt}</p>}
                    </div>
                  </Link>
                </article>
              </li>
            );
          })}
        </ol>
      ) : (
        <div className="mt-10 rounded-2xl border border-line bg-card p-10 text-center">
          <p className="font-display text-xl font-bold">Series này chưa có bài nào được đăng</p>
          <p className="mt-2 text-muted">Bạn xem tạm các bài mới nhất trên trang chủ nhé.</p>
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
