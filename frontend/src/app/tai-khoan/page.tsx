import type { Metadata } from "next";
import { AccountView } from "./AccountView";

export const metadata: Metadata = { title: "Tài khoản và hoạt động", robots: { index: false, follow: false } };

export default function AccountPage() {
  return (
    <main id="main" className="max-w-3xl mx-auto px-4 pb-20">
      <section className="pt-14 pb-8">
        <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-accent">Tài khoản</p>
        <h1 className="mt-3 font-display text-4xl md:text-5xl font-extrabold tracking-tight">Tài khoản và hoạt động</h1>
      </section>
      <AccountView />
    </main>
  );
}
