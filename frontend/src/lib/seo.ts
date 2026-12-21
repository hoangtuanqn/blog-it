import type { Metadata } from 'next';
import { SITE_URL } from '@/config/env';
import {
  AUTHOR,
  SOCIAL,
  DEFAULT_OG,
  IMAGES,
  OG_SIZE,
  RSS_TYPES,
  SITE_DESC,
  SITE_LANG,
  SITE_LOCALE,
  SITE_NAME,
} from '@/config/site';
import { extractFaq } from './faq';
import { categoryHref, categoryLabel, publicPath } from './format';
import type { Post } from './types';

export const absUrl = (path: string) => `${SITE_URL}${publicPath(path)}`;

export function pageMetadata(o: { title: string; description: string; path: string; image?: string }): Metadata {
  // ảnh ngoài site (ảnh bìa GitHub) đã là URL đầy đủ
  const image = o.image
    ? { url: /^https?:\/\//.test(o.image) ? o.image : absUrl(o.image), width: 1200, height: 630 }
    : DEFAULT_OG;
  return {
    title: o.title,
    description: o.description,
    alternates: { canonical: o.path, types: RSS_TYPES },
    openGraph: {
      type: 'website',
      url: o.path,
      siteName: SITE_NAME,
      locale: SITE_LOCALE,
      title: o.title,
      description: o.description,
      images: [image],
    },
    twitter: {
      card: 'summary_large_image',
      title: o.title,
      description: o.description,
      images: [image.url],
    },
  };
}

// Many social crawlers handle AVIF poorly or not at all, so every cover keeps a PNG twin for og:image.
const shareImage = (thumbnail: string) => absUrl(thumbnail.replace(/\.avif$/i, '.png'));

export function postMetadata(p: Post): Metadata {
  const url = absUrl(`/${p.slug}`);
  const image = shareImage(p.thumbnail);
  return {
    title: p.title,
    description: p.meta_description,
    keywords: p.tags,
    authors: [{ name: p.author || AUTHOR.name }],
    alternates: { canonical: url, types: RSS_TYPES },
    openGraph: {
      type: 'article',
      url,
      siteName: SITE_NAME,
      title: p.title,
      description: p.meta_description,
      locale: SITE_LOCALE,
      images: [{ url: image, ...OG_SIZE, alt: p.title }],
      publishedTime: new Date(p.created_at).toISOString(),
      modifiedTime: new Date(p.updated_at).toISOString(),
      section: categoryLabel(p.category),
      tags: p.tags,
    },
    twitter: {
      card: 'summary_large_image',
      title: p.title,
      description: p.meta_description,
      images: [image],
    },
  };
}

export const breadcrumb = (items: { name: string; url: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: item.name,
    item: item.url,
  })),
});

const sameAs = Object.values(SOCIAL).filter(Boolean);

const authorSchema = () => ({
  '@type': 'Person',
  name: AUTHOR.name,
  image: absUrl(IMAGES.avatar),
  url: absUrl('/about'),
  jobTitle: AUTHOR.jobTitle,
  description: AUTHOR.bio,
  worksFor: { '@type': 'Organization', name: AUTHOR.org },
  ...(sameAs.length && { sameAs }),
});

export function postJsonLd(p: Post) {
  const url = absUrl(`/${p.slug}`);
  const faq = extractFaq(p.content_md ?? '');
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: p.title,
      description: p.meta_description,
      image: shareImage(p.thumbnail),
      datePublished: new Date(p.created_at).toISOString(),
      dateModified: new Date(p.updated_at).toISOString(),
      author: { ...authorSchema(), name: p.author || AUTHOR.name },
      publisher: {
        '@type': 'Organization',
        name: SITE_NAME,
        logo: { '@type': 'ImageObject', url: absUrl(IMAGES.logo) },
      },
      inLanguage: SITE_LANG,
      keywords: p.tags.join(', '),
      mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    },
    breadcrumb([
      { name: 'Blog', url: absUrl('/') },
      { name: categoryLabel(p.category), url: absUrl(categoryHref(p.category)) },
      { name: p.title, url },
    ]),
    ...(faq.length
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: faq.map((f) => ({
              '@type': 'Question',
              name: f.question,
              acceptedAnswer: { '@type': 'Answer', text: f.answer },
            })),
          },
        ]
      : []),
  ];
}

const PERSON = { ...authorSchema(), '@id': absUrl('/about#person') };

const ORG = {
  '@type': 'Organization',
  '@id': absUrl('/#org'),
  name: SITE_NAME,
  url: absUrl('/'),
  logo: absUrl(IMAGES.logo),
  founder: { '@id': PERSON['@id'] },
};

export const siteJsonLd = () => ({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': absUrl('/#website'),
      name: SITE_NAME,
      url: absUrl('/'),
      description: SITE_DESC,
      inLanguage: SITE_LANG,
      publisher: { '@id': ORG['@id'] },
    },
    ORG,
    PERSON,
  ],
});

export const categoryJsonLd = (name: string, href: string) =>
  breadcrumb([
    { name: 'Blog', url: absUrl('/') },
    { name, url: absUrl(href) },
  ]);

export const jsonLdString = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c');
