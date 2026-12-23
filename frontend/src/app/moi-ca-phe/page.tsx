import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { FaMugHot } from 'react-icons/fa6';
import { getCoffee } from '@/lib/api';
import { pageMetadata } from '@/lib/seo';
import { CoffeeCard } from './CoffeeCard';

export const metadata: Metadata = {
  ...pageMetadata({
    title: 'Mời mình ly cà phê',
    description: 'Ủng hộ blog bằng một ly cà phê qua chuyển khoản.',
    path: '/moi-ca-phe',
  }),
  // trang có số tài khoản, không cần lên Google
  robots: { index: false, follow: true },
};

export default async function CoffeePage() {
  const coffee = await getCoffee();
  if (!coffee) notFound();

  return (
    <main id="main" className="mx-auto max-w-4xl px-4 pt-6 pb-24">
      <header className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
        <span className="grid size-20 shrink-0 -rotate-6 place-items-center rounded-3xl bg-sun text-onsun shadow-lg">
          <FaMugHot aria-hidden="true" className="size-10" />
        </span>
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-balance md:text-4xl">
            Mời mình ly cà phê nhé
          </h1>
          <p className="mt-1.5 text-muted">
            Bài nào giúp được bạn thì một ly cà phê là lời động viên lớn. Không mời cũng không sao, cứ đọc thoải mái.
          </p>
        </div>
      </header>
      <CoffeeCard coffee={coffee} />
      <p className="mt-8 text-center text-sm text-muted">
        Cảm ơn bạn rất nhiều.{' '}
        <Link href="/" className="inline-flex min-h-11 items-center text-accent underline">
          Đọc tiếp bài viết
        </Link>
      </p>
    </main>
  );
}
