import type { Metadata } from 'next';
import { VerifyView } from '@/components/layout/AuthFlows';

export const metadata: Metadata = { title: 'Xác minh email', robots: { index: false, follow: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return (
    <main id="main" className="mx-auto max-w-md px-4 pb-20 pt-10">
      <VerifyView token={token ?? ''} />
    </main>
  );
}
