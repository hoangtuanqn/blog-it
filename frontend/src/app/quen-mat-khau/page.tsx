import type { Metadata } from 'next';
import { ForgotForm } from '@/components/layout/AuthFlows';

export const metadata: Metadata = { title: 'Quên mật khẩu', robots: { index: false, follow: false } };

export default function Page() {
  return (
    <main id="main" className="mx-auto max-w-md px-4 pb-20 pt-10">
      <ForgotForm />
    </main>
  );
}
