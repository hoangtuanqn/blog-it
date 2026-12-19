'use client';

import { LoginForm, type AuthMode } from '@/components/layout/LoginModal';

export function LoginPageForm({ next, initialMode }: { next: string; initialMode: AuthMode }) {
  return <LoginForm heading="h1" next={next} initialMode={initialMode} onDone={() => window.location.assign(next)} />;
}
