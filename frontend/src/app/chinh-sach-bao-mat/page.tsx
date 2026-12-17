import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { StaticPage } from '@/components/layout/StaticPage';
import { getPage } from '@/lib/api';
import { pageMetadata } from '@/lib/seo';

const SLUG = 'chinh-sach-bao-mat';
// sửa trong admin là thấy ngay, và build không cần backend
export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage(SLUG);
  return page ? pageMetadata({ title: page.title, description: page.meta_description, path: `/${SLUG}` }) : {};
}

export default async function PrivacyPage() {
  const page = await getPage(SLUG);
  if (!page) notFound();
  return <StaticPage page={page} eyebrow="Pháp lý" />;
}
