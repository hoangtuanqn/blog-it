import { cache } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleEnhancer } from "@/components/post/ArticleEnhancer";
import { AuthorBox } from "@/components/post/AuthorBox";
import { Comments } from "@/components/post/Comments";
import { NewsletterAside } from "@/components/post/NewsletterAside";
import { ReadingProgress } from "@/components/post/ReadingProgress";
import { ReadTracker } from "@/components/post/ReadTracker";
import { RelatedPosts } from "@/components/post/RelatedPosts";
import { SaveButton } from "@/components/post/SaveButton";
import { ShareLinks } from "@/components/post/ShareLinks";
import { TocMobile, TocSidebar } from "@/components/post/Toc";
import { Avatar } from "@/components/ui/Avatar";
import { NewsletterBand } from "@/components/ui/NewsletterBand";
import { getPost } from "@/lib/api";
import { categoryHref, categoryLabel, fmtDate, fmtIsoDate, postToCard, publicPath } from "@/lib/format";
import { renderMarkdown } from "@/lib/markdown";
import { absUrl, jsonLdString, postJsonLd, postMetadata } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

const load = cache(getPost); // generateMetadata + page dùng chung 1 lần gọi API

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await load(slug);
  return post ? postMetadata(post) : {};
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const post = await load(slug);
  if (!post || !post.content_md) notFound();

  const { before, after, toc } = renderMarkdown(post.content_md);
  const cat = categoryLabel(post.category);
  const url = absUrl(`/${post.slug}`);
  const published = fmtIsoDate(post.created_at);
  const updated = fmtIsoDate(post.updated_at);
  const lede = post.lede || post.meta_description;

  return (
    <main id="main" className="max-w-6xl mx-auto px-4 pt-8 pb-20">
      {postJsonLd(post).map((ld, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(ld) }} />
      ))}
      <ArticleEnhancer minutes={post.read_minutes} />

      <section className="mb-10 border-b border-line pb-8">
        <nav aria-label="Breadcrumb" className="text-sm text-muted">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link href="/" className="hover:text-fg">
                Blog
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href={categoryHref(post.category)} className="inline-flex min-h-11 items-center hover:text-fg">
                {cat}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="text-fg truncate max-w-[16rem] sm:max-w-none" aria-current="page">
              {post.title}
            </li>
          </ol>
        </nav>
        <header className="mt-3">
          <Link href={categoryHref(post.category)} className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-accent hover:underline">
            {cat}
          </Link>
          <h1 className="mt-3 font-display text-3xl md:text-[2.6rem] font-extrabold leading-[1.2] tracking-tight text-balance">{post.title}</h1>
          <p className="mt-4 max-w-3xl text-lg text-muted">{lede}</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3 text-sm">
            <Link href="/about" className="flex items-center gap-2 font-semibold hover:text-accent">
              <Avatar />
              <span>{post.author || "Tuấn"}</span>
            </Link>
            <span className="text-muted">
              <time dateTime={published}>{fmtDate(post.created_at)}</time> · cập nhật <time dateTime={updated}>{fmtDate(post.updated_at)}</time>
            </span>
            <span className="text-muted">{post.read_minutes} phút đọc</span>
            <SaveButton item={{ id: post.slug, title: post.title, url: `/${post.slug}`, cat }} />
          </div>
        </header>
      </section>

      <div className="grid lg:grid-cols-[minmax(0,1fr)_17rem] gap-12 xl:gap-16">
        <article className="relative min-w-0">
          <div className="hidden min-[1360px]:block absolute -left-[4.75rem] top-0 h-full" role="group" aria-label="Chia sẻ bài viết">
            <div className="sticky top-28 flex flex-col items-center gap-2">
              <ShareLinks url={url} />
            </div>
          </div>

          <figure>
            <div className="relative aspect-video overflow-hidden rounded-2xl bg-line ring-1 ring-line">
              <Image src={publicPath(post.thumbnail)} alt={post.title} fill priority sizes="(min-width:1024px) 760px, 100vw" className="object-cover" />
            </div>
          </figure>

          <TocMobile toc={toc} />

          {/* before/after là HTML do lib/markdown.ts dựng: đã escape HTML thô, link chỉ http(s)/mailto/nội bộ */}
          <div className="article mt-10">
            <div dangerouslySetInnerHTML={{ __html: before }} className="contents" />
            {after && (
              <>
                <NewsletterAside />
                <div dangerouslySetInnerHTML={{ __html: after }} className="contents" />
              </>
            )}
          </div>

          {post.tags.length > 0 && (
            <div className="mt-10 flex flex-wrap gap-2 text-sm">
              {post.tags.map((t) => (
                <Link key={t} href={`/topics?q=${encodeURIComponent(t)}`} className="inline-flex min-h-11 items-center rounded-md border border-line px-3 text-muted transition hover:border-accent hover:text-accent">
                  #{t}
                </Link>
              ))}
            </div>
          )}

          <div className="mt-10 rounded-2xl border border-line bg-card p-6 md:p-8">
            <p className="font-display text-xl font-bold">Thấy hữu ích? Gửi cho đồng đội</p>
            <p className="mt-1 text-sm text-muted">Một lượt chia sẻ giúp bài viết đến đúng người đang cần.</p>
            <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Chia sẻ bài viết">
              <ShareLinks url={url} />
            </div>
          </div>

          <AuthorBox />
          <Comments slug={post.slug} />
          <ReadTracker slug={post.slug} />
          <ReadingProgress slug={post.slug} title={post.title} url={`/${post.slug}`} />
        </article>

        <TocSidebar toc={toc} minutes={post.read_minutes} />
      </div>

      <RelatedPosts posts={(post.related ?? []).map(postToCard)} />

      <div className="mt-16">
        <NewsletterBand />
      </div>
      <div className="h-16 lg:hidden" aria-hidden="true" />
    </main>
  );
}
