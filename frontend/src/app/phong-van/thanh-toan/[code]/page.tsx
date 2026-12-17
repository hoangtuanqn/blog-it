import type { Metadata } from 'next';
import { Checkout } from '../../_components/Checkout';

export const metadata: Metadata = { title: 'Thanh toán gói VIP', robots: { index: false, follow: false } };

export default async function CheckoutPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  return (
    <main id="main" className="pb-24">
      <Checkout code={code} />
    </main>
  );
}
