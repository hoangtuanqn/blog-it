import { cache, Fragment } from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ImageLightbox } from '@/components/post/ImageLightbox';
import { AdSlot } from '@/components/post/AdSlot';
import { ReadingToolbar } from '@/components/post/ReadingToolbar';
import { ArticleEnhancer } from '@/components/post/ArticleEnhancer';
import { AuthorBox } from '@/components/post/AuthorBox';
import { Comments } from '@/components/post/Comments';
import { PostHeader } from '@/components/post/PostHeader';
import { PostTags } from '@/components/post/PostTags';
import { ReadingProgress } from '@/components/post/ReadingProgress';
import { ReadTracker } from '@/components/post/ReadTracker';
import { RelatedPosts } from '@/components/post/RelatedPosts';
import { ShareCallout } from '@/components/post/ShareCallout';
import { ShareLinks } from '@/components/post/ShareLinks';
import { TocMobile, TocSidebar } from '@/components/post/Toc';
import { StaticPage } from '@/components/layout/StaticPage';
import { getPage, getPost } from '@/lib/api';
import { getQuestionsForPost } from '@/lib/interview';
import { LinkList } from '../phong-van/_components/LinkList';
import { categoryLabel, postToCard, publicPath } from '@/lib/format';
import { placeAds } from '@/lib/adPlacement';
import { renderMarkdown } from '@/lib/markdown';
import { absUrl, jsonLdString, pageMetadata, postJsonLd, postMetadata } from '@/lib/seo';

type Props = { params: Promise<{ slug: string }> };

const load = cache(getPost);
const loadPage = cache(getPage);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await load(slug);
  if (post) return postMetadata(post);
  const page = await loadPage(slug);
  return page ? pageMetadata({ title: page.title, description: page.meta_description, path: `/${slug}` }) : {};
}

// trang bài: gạch chân chuyên mục của bài; dưới lg nhường chỗ cho thanh công cụ đọc nên ẩn hàng chuyên mục và menu đáy
function postChromeCss(category: string) {
  return `
#catnav a[data-cat=${JSON.stringify(category.toLowerCase())}] { border-color: rgb(var(--accent)); color: rgb(var(--fg)); }
@media (max-width: 1023px) {
  #catnav, #bottomnav { display: none; }
  body { padding-bottom: env(safe-area-inset-bottom); }
  html { scroll-padding-bottom: 5rem; }
  #to-top { bottom: calc(1rem + env(safe-area-inset-bottom)); }
}`;
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const post = await load(slug);
  if (!post) {
    const page = await loadPage(slug);
    if (page) return <StaticPage page={page} />;
  }
  if (!post || !post.content_md) notFound();

  const { sections, toc } = renderMarkdown(post.content_md);
  const ads = post.ads ?? [];
  const slots = placeAds(
    sections.map((section) => section.length),
    ads.length,
  );
  // một banner ngang mỗi bài: ưu tiên vị trí sau cùng có ảnh ngang
  const wideAd = ads.findLast((ad) => ad.image_wide);
  const adsBefore = (index: number) =>
    ads.filter((_, i) => slots[i] === index).map((ad) => <AdSlot key={ad.id} ad={ad} wide={ad === wideAd} />);
  const url = absUrl(`/${post.slug}`);
  // ảnh bìa đứng sau phần mở bài để người đọc gặp chữ trước; bài không có phần mở thì ảnh đứng đầu
  const coverAt = sections[0]?.startsWith('<h2') ? 0 : 1;
  const cover = (
    <figure className="my-8">
      <div className="relative aspect-video overflow-hidden rounded-2xl bg-line ring-1 ring-line">
        <Image
          src={publicPath(post.thumbnail)}
          alt={post.title}
          fill
          priority
          sizes="(min-width:1024px) 760px, 100vw"
          className="object-cover"
        />
      </div>
    </figure>
  );
  const questions = await getQuestionsForPost(post.slug).catch(() => []);

  return (
    <main id="main" className="max-w-6xl mx-auto px-4 pt-8 pb-20">
      {postJsonLd(post).map((ld, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(ld) }} />
      ))}
      <ArticleEnhancer minutes={post.read_minutes} />
      <style>{postChromeCss(post.category)}</style>
      <ReadingToolbar
        item={{ id: post.slug, title: post.title, url: `/${post.slug}`, cat: categoryLabel(post.category) }}
      />
      <ImageLightbox />

      <article>
        <PostHeader post={post} />

        <div className="grid lg:grid-cols-[minmax(0,1fr)_17rem] gap-12 xl:gap-16">
          <div className="relative min-w-0">
            <div
              className="hidden min-[1360px]:block absolute -left-[4.75rem] top-0 h-full"
              role="group"
              aria-label="Chia sẻ bài viết"
            >
              <div className="sticky top-28 flex flex-col items-center gap-2">
                <ShareLinks url={url} />
              </div>
            </div>

            <TocMobile toc={toc} />

            {/* sections là HTML do lib/markdown.ts dựng: đã escape HTML thô, link chỉ http(s)/mailto/nội bộ */}
            <div className="article mt-6">
              {sections.map((html, i) => (
                <Fragment key={i}>
                  {i === coverAt && cover}
                  {adsBefore(i)}
                  <div dangerouslySetInnerHTML={{ __html: html }} className="contents" />
                </Fragment>
              ))}
              {coverAt >= sections.length && cover}
              {adsBefore(sections.length)}
            </div>

            <PostTags tags={post.tags} />
            <ShareCallout url={url} />

            <LinkList
              heading="Câu hỏi phỏng vấn về chủ đề này"
              links={questions.map(({ path, title }) => ({ href: `/phong-van/${path}`, title }))}
            />
            <AuthorBox />
            <Comments slug={post.slug} />
            <ReadTracker slug={post.slug} />
            <ReadingProgress slug={post.slug} title={post.title} url={`/${post.slug}`} />
          </div>

          <TocSidebar toc={toc} minutes={post.read_minutes} />
        </div>
      </article>

      <RelatedPosts posts={(post.related ?? []).map(postToCard)} />
    </main>
  );
}
