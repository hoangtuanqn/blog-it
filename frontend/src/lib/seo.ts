import type { Metadata } from "next";
import { categoryHref, categoryLabel, publicPath } from "./format";
import type { Post } from "./types";

export const SITE_NAME = "Tuấn IT";
export const SITE_TITLE = "Tuấn IT – Blog của người làm kỹ thuật";
export const SITE_DESC = "Blog chia sẻ kiến thức lập trình, kiến trúc hệ thống, DevOps và kinh nghiệm làm nghề của Tuấn IT.";

export const siteUrl = () => (process.env.SITE_URL ?? "https://tuanitz.com").replace(/\/$/, "");
export const DEFAULT_OG = { url: "/assets/og-default.png", width: 1280, height: 720, alt: SITE_NAME };
// alternates của page ghi đè layout (merge nông) nên mỗi page phải tự kèm link RSS
export const RSS_TYPES = { "application/rss+xml": [{ url: "/feed.xml", title: SITE_NAME }] };
export const absUrl = (path: string) => `${siteUrl()}${publicPath(path)}`;

/** Metadata cho trang không phải bài: title/description/canonical/OG/Twitter + ảnh OG mặc định. */
export function pageMetadata(o: { title: string; description: string; path: string }): Metadata {
  return {
    title: o.title,
    description: o.description,
    alternates: { canonical: o.path, types: RSS_TYPES },
    openGraph: { type: "website", url: o.path, siteName: SITE_NAME, locale: "vi_VN", title: o.title, description: o.description, images: [DEFAULT_OG] },
    twitter: { card: "summary_large_image", title: o.title, description: o.description, images: [DEFAULT_OG.url] },
  };
}

export function postMetadata(p: Post): Metadata {
  const url = absUrl(`/${p.slug}`);
  const image = absUrl(p.thumbnail);
  return {
    title: p.title,
    description: p.meta_description,
    keywords: p.tags,
    authors: [{ name: p.author || "Tuấn" }],
    alternates: { canonical: url, types: RSS_TYPES },
    openGraph: {
      type: "article",
      url,
      siteName: SITE_NAME,
      title: p.title,
      description: p.meta_description,
      locale: "vi_VN",
      images: [{ url: image, width: 1280, height: 720, alt: p.title }],
      publishedTime: new Date(p.created_at).toISOString(),
      modifiedTime: new Date(p.updated_at).toISOString(),
      section: categoryLabel(p.category),
      tags: p.tags,
    },
    twitter: { card: "summary_large_image", title: p.title, description: p.meta_description, images: [image] },
  };
}

export function postJsonLd(p: Post) {
  const url = absUrl(`/${p.slug}`);
  return [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: p.title,
      description: p.meta_description,
      image: absUrl(p.thumbnail),
      datePublished: new Date(p.created_at).toISOString(),
      dateModified: new Date(p.updated_at).toISOString(),
      author: {
        "@type": "Person",
        name: p.author || "Tuấn",
        image: absUrl("/avatar-light.webp"),
        url: absUrl("/about"),
        jobTitle: "Software Engineer",
        worksFor: { "@type": "Organization", name: "MST Software" },
      },
      publisher: {
        "@type": "Organization",
        name: SITE_NAME,
        logo: { "@type": "ImageObject", url: absUrl("/logo-tuanitz.png") },
      },
      inLanguage: "vi",
      keywords: p.tags.join(", "),
      mainEntityOfPage: { "@type": "WebPage", "@id": url },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Blog", item: absUrl("/") },
        { "@type": "ListItem", position: 2, name: categoryLabel(p.category), item: absUrl(categoryHref(p.category)) },
        { "@type": "ListItem", position: 3, name: p.title, item: url },
      ],
    },
  ];
}

const PERSON = {
  "@type": "Person",
  "@id": absUrl("/about#person"),
  name: "Tuấn",
  url: absUrl("/about"),
  image: absUrl("/avatar-light.webp"),
  jobTitle: "Software Engineer",
  worksFor: { "@type": "Organization", name: "MST Software" },
};
const ORG = { "@type": "Organization", "@id": absUrl("/#org"), name: SITE_NAME, url: absUrl("/"), logo: absUrl("/logo-tuanitz.png"), founder: { "@id": PERSON["@id"] } };

/** Trang chủ + about: WebSite, Organization, Person. Chưa có route /search thật nên không khai SearchAction. */
export const siteJsonLd = () => ({
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", "@id": absUrl("/#website"), name: SITE_NAME, url: absUrl("/"), description: SITE_DESC, inLanguage: "vi", publisher: { "@id": ORG["@id"] } },
    ORG,
    PERSON,
  ],
});

export const categoryJsonLd = (name: string, href: string) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Blog", item: absUrl("/") },
    { "@type": "ListItem", position: 2, name: name, item: absUrl(href) },
  ],
});

/** JSON-LD an toàn khi nhúng vào <script>: chặn "</script>" */
export const jsonLdString = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");
