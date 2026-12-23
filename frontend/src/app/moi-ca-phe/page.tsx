import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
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
    <main id="main" className="mx-auto max-w-2xl px-4 pt-6 pb-24">
      <h1 className="font-display text-2xl font-extrabold tracking-tight md:text-4xl">Mời mình ly cà phê</h1>
      <p className="mt-2 text-muted">
        Nếu bài viết giúp được bạn, quét mã để mời mình một ly. Không mời cũng không sao.
      </p>
      <CoffeeCard coffee={coffee} />
    </main>
  );
}
