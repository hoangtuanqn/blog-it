"use client";

import { LoginForm } from "@/components/layout/LoginModal";

export function LoginPageForm({ next }: { next: string }) {
  return <LoginForm next={next} onDone={() => window.location.assign(next)} />;
}
