import type { Metadata } from 'next';
import { LoginPageForm } from './LoginPageForm';

export const metadata: Metadata = {
  title: 'Đăng nhập',
  robots: { index: false, follow: false },
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  // chỉ nhận đường dẫn cùng site, tránh chuyển hướng ra ngoài
  const back = next && /^\/(?!\/|\\)/.test(next) ? next : '/';
  return (
    <main id="main" className="mx-auto max-w-md px-4 pb-20 pt-10">
      <LoginPageForm next={back} />
    </main>
  );
}
