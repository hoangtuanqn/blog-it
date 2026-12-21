import type { Metadata } from 'next';
import Link from 'next/link';
import { getGlossary } from '@/lib/api';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Thuật ngữ',
  description: 'Giải thích ngắn gọn, dễ hiểu các thuật ngữ công nghệ hay gặp trong bài viết trên Tuấn IT.',
  path: '/thuat-ngu',
});

export default async function GlossaryPage() {
  const terms = await getGlossary();

  return (
    <main id="main" className="max-w-6xl mx-auto px-4 pt-12 pb-20">
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href="/" className="hover:text-fg">
          Blog
        </Link>{' '}
        / <span className="text-fg">Thuật ngữ</span>
      </nav>
      <h1 className="mt-4 font-display text-4xl md:text-5xl font-extrabold tracking-tight">Thuật ngữ</h1>
      <p className="mt-3 text-lg text-muted">Giải thích ngắn gọn các từ chuyên môn hay gặp trong bài viết.</p>
      {terms.length > 0 ? (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {terms.map((t) => (
            <li key={t.slug}>
              <Link
                href={`/thuat-ngu/${t.slug}`}
                className="block h-full rounded-2xl border border-line bg-card p-5 transition hover:border-accent"
              >
                <span className="font-display text-lg font-bold">{t.term}</span>
                <span className="mt-1 block text-sm text-muted">{t.short_desc}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-8 text-muted">Chưa có thuật ngữ nào.</p>
      )}
    </main>
  );
}
