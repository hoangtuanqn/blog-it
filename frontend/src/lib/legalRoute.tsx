import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { StaticPage } from '@/components/layout/StaticPage';
import { getPage } from '@/lib/api';
import { pageMetadata } from '@/lib/seo';

export function legalMetadata(slug: string) {
  return async (): Promise<Metadata> => {
    const page = await getPage(slug);
    return page ? pageMetadata({ title: page.title, description: page.meta_description, path: `/${slug}` }) : {};
  };
}

export function legalPage(slug: string) {
  return async function LegalRoute() {
    const page = await getPage(slug);
    if (!page) notFound();
    return <StaticPage page={page} eyebrow="Pháp lý" />;
  };
}
