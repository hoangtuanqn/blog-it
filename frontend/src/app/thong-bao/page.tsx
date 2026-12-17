import type { Metadata } from 'next';
import { NotifyAction } from './NotifyAction';

export const metadata: Metadata = { title: 'Thông báo bài mới', robots: { index: false, follow: false } };

export default async function NotifyPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return (
    <main id="main" className="max-w-xl mx-auto px-4 pb-20 pt-16">
      <NotifyAction token={token ?? ''} />
    </main>
  );
}
