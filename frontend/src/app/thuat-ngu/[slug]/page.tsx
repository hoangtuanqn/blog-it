import { cache } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { TermPopover } from '@/components/post/TermPopover';
import { getGlossaryMap, getGlossaryTerm } from '@/lib/api';
import { renderMarkdown } from '@/lib/markdown';
import { pageMetadata } from '@/lib/seo';

type Props = { params: Promise<{ slug: string }> };

const load = cache(getGlossaryTerm);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const term = await load(slug);
  if (!term) return {};
  return pageMetadata({ title: `${term.term} là gì?`, description: term.short_desc, path: `/thuat-ngu/${slug}` });
}

export default async function GlossaryTermPage({ params }: Props) {
  const { slug } = await params;
  const term = await load(slug);
  if (!term) notFound();

  const { sections } = renderMarkdown(term.body_md, await getGlossaryMap());

  return (
    <main id="main" className="max-w-3xl mx-auto px-4 pt-12 pb-20">
      <TermPopover />
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href="/" className="hover:text-fg">
          Blog
        </Link>{' '}
        /{' '}
        <Link href="/thuat-ngu" className="hover:text-fg">
          Thuật ngữ
        </Link>{' '}
        / <span className="text-fg">{term.term}</span>
      </nav>
      <h1 className="mt-4 font-display text-4xl md:text-5xl font-extrabold tracking-tight">{term.term}</h1>
      <p className="mt-3 text-lg text-muted">{term.short_desc}</p>
      {/* renderMarkdown đã escape HTML thô, giống trang bài */}
      <div className="article mt-8" dangerouslySetInnerHTML={{ __html: sections.join('\n') }} />
      <Link href="/thuat-ngu" className="mt-10 inline-block text-accent hover:underline">
        ← Tất cả thuật ngữ
      </Link>
    </main>
  );
}
