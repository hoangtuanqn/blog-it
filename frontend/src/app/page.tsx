import Image from "next/image";
import Link from "next/link";
import { Avatar } from "@/components/ui/Avatar";
import { ContinueReading } from "@/components/post/ContinueReading";
import { ForYou } from "@/components/post/ForYou";
import { PostCard } from "@/components/post/PostCard";
import { PostRow } from "@/components/post/PostRow";
import { getCategories, getPosts, getTags } from "@/lib/api";
import { categoryHref, categoryLabel, postToCard } from "@/lib/format";
import { jsonLdString, siteJsonLd, SITE_DESC, SITE_TITLE, DEFAULT_OG, RSS_TYPES } from "@/lib/seo";

export const metadata = {
  title: { absolute: SITE_TITLE },
  description: SITE_DESC,
  alternates: { canonical: "/", types: RSS_TYPES },
  openGraph: { type: "website", siteName: "Tuấn IT", locale: "vi_VN", title: SITE_TITLE, description: SITE_DESC, url: "/", images: [DEFAULT_OG] },
  twitter: { card: "summary_large_image", title: SITE_TITLE, description: SITE_DESC, images: [DEFAULT_OG.url] },
};

const label = "font-mono text-xs font-bold uppercase tracking-[0.18em]";

export default async function HomePage() {
  const [{ items }, tags, categories] = await Promise.all([getPosts({ limit: 12 }), getTags(), getCategories()]);
  const all = items.map(postToCard);
  const [main, ...rest] = all;
  // ít bài thì bỏ cột "nổi bật khác": bài nổi bật nằm ngang, phần còn lại xuống lưới "Mới nhất"
  const side = rest.length >= 3 ? rest.slice(0, 4) : [];
  const latest = rest.slice(side.length);

  if (!main)
    return (
      <main id="main" className="max-w-6xl mx-auto px-4 py-24 text-center">
        <h1 className="font-display text-3xl font-bold">Chưa có bài viết nào</h1>
        <p className="mt-3 text-muted">Quay lại sau nhé, bài mới sẽ sớm xuất hiện.</p>
      </main>
    );

  return (
    <main id="main" className="max-w-7xl mx-auto px-4">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(siteJsonLd()) }} />
      <h1 className="sr-only">Tuấn IT – Blog của người làm kỹ thuật</h1>

      <section className="pt-6 sm:pt-10" aria-label="Bài nổi bật">
        <div className={side.length ? "grid gap-4 lg:grid-cols-12" : "grid gap-4"}>
          <article className={`group relative flex flex-col ${side.length ? "lg:col-span-7" : "lg:flex-row"} rounded-[22px] border border-line bg-card p-1.5 transition-colors hover:border-accent`}>
            <div className={`relative aspect-video overflow-hidden rounded-[14px] border border-line bg-line ${side.length ? "" : "lg:w-1/2 lg:shrink-0"}`}>
              <Image src={main.thumb} alt="" fill priority sizes="(min-width:1024px) 720px, 100vw" className="object-cover" />
            </div>
            <div className={`flex flex-col gap-3 px-2.5 pb-3 pt-3 sm:px-3.5 ${side.length ? "" : "lg:flex-1 lg:justify-center"}`}>
              <p className={`${label} flex flex-wrap gap-x-2.5`}>
                <span className="text-accent">Bài viết</span>
                <span className="text-muted">{main.category}</span>
              </p>
              <h2 className="font-display text-xl sm:text-2xl md:text-3xl font-bold leading-[1.2] tracking-tight text-balance">
                <Link href={main.href} className="after:absolute after:inset-0 group-hover:text-accent transition-colors">
                  {main.title}
                </Link>
              </h2>
              {main.desc && <p className="text-muted leading-relaxed line-clamp-3">{main.desc}</p>}
              <p className="text-sm text-muted">
                <time dateTime={main.dateIso}>{main.dateLabel}</time> · {main.minutes} phút đọc
              </p>
              <p className="border-t border-dashed border-line pt-3 text-sm font-medium">Tuấn</p>
            </div>
          </article>
          {side.length > 0 && (
            <div className="min-w-0 lg:col-span-5">
              <h2 className="sr-only">Bài nổi bật khác</h2>
              <div className="grid gap-2.5">
                {side.map((p) => (
                  <PostRow key={p.href} post={p} />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <div className="mt-16 pb-16">
        <ContinueReading />
        <ForYou />
        {latest.length > 0 && (
          <section aria-label="Bài mới nhất">
            <div>
              <h2 className="font-display text-3xl font-extrabold tracking-tight">Mới nhất</h2>
              <p className="mt-1 text-sm text-muted">Bài viết mới nhất trên blog</p>
            </div>
            {categories.length > 0 && (
              <nav aria-label="Lọc theo chủ đề" className="mt-5 flex gap-2 overflow-x-auto pb-1">
                <Link href="/" aria-current="page" className="shrink-0 rounded-md px-3 py-1.5 text-sm font-medium transition bg-accent text-onacc">
                  Tất cả
                </Link>
                {categories.map((c) => (
                  <Link key={c.name} href={categoryHref(c.name)} className="shrink-0 rounded-md px-3 py-1.5 text-sm font-medium transition border border-line text-muted hover:border-accent hover:text-accent">
                    {categoryLabel(c.name)} · {c.count}
                  </Link>
                ))}
              </nav>
            )}
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10 mt-8">
              {latest.map((p, i) => (
                <PostCard key={p.href} post={p} variant={i === 0 && latest.length >= 3 ? "wide" : "default"} />
              ))}
            </div>
          </section>
        )}

        <div className={`${latest.length ? "mt-16 border-t border-line pt-10" : "mt-14"} grid gap-10 md:grid-cols-3`}>
          <section aria-label="Bài mới đăng">
            <h2 className={`${label} text-muted`}>Bài mới đăng</h2>
            <ol className="mt-4 space-y-5">
              {all.slice(0, 3).map((p, i) => (
                <li key={p.href} className="group relative flex gap-3">
                  <span className="font-display text-2xl font-bold text-accent/60 leading-none w-7 shrink-0">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3 className="text-sm font-semibold leading-snug group-hover:text-accent transition-colors">
                      <Link href={p.href} className="after:absolute after:inset-0">
                        {p.title}
                      </Link>
                    </h3>
                    <p className="mt-1 text-xs text-muted">
                      {p.category} · {p.minutes} phút đọc
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
          {tags.length > 0 && (
            <section aria-label="Thẻ phổ biến">
              <h2 className={`${label} text-muted`}>Thẻ phổ biến</h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {tags.slice(0, 10).map((t) => (
                  <Link key={t.name} href={`/tag/${encodeURIComponent(t.name)}`} className="inline-flex min-h-11 md:min-h-0 items-center rounded-md border border-line px-2.5 py-1 text-[13px] hover:border-accent hover:text-accent transition">
                    {t.name}
                  </Link>
                ))}
              </div>
              <Link href="/topics" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-accent hover:underline">
                Xem tất cả {tags.length} chủ đề →
              </Link>
            </section>
          )}
          <section aria-label="Về tác giả" className="flex gap-4 items-start">
            <Avatar className="w-14 h-14" />
            <div>
              <p className="font-display text-lg font-semibold">Chào, mình là Tuấn</p>
              <p className="mt-1 text-sm text-muted leading-relaxed">
                Software Engineer &amp; Founder MST Software. Nghiên cứu và phát triển các giải pháp công nghệ trong lĩnh vực MMO, giúp doanh nghiệp bán hàng trực tuyến tự động hóa quy trình vận hành và nâng cao hiệu quả kinh doanh. Sinh viên năm 2 Đại học FPT, tốt nghiệp loại xuất sắc FPT Aptech (2024–2026).
              </p>
            </div>
          </section>
        </div>
      </div>

    </main>
  );
}
