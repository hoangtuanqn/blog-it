import type { Metadata } from 'next';
import { ClaimForm } from './ClaimForm';

export const metadata: Metadata = {
  title: 'Xác nhận agent',
  robots: { index: false, follow: false },
};

export default function AgentClaimPage() {
  return (
    <main id="main" className="mx-auto max-w-md px-4 pb-20 pt-10">
      <ClaimForm />
    </main>
  );
}
