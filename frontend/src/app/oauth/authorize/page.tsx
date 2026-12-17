import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ConsentForm } from './ConsentForm';

export const metadata: Metadata = {
  title: 'Cấp quyền cho ứng dụng',
  robots: { index: false, follow: false },
};

export default function AuthorizePage() {
  return (
    <main id="main" className="mx-auto max-w-md px-4 pb-20 pt-10">
      <Suspense>
        <ConsentForm />
      </Suspense>
    </main>
  );
}
