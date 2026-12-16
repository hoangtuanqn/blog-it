import type { Metadata } from "next";
import { NotifyAction } from "./NotifyAction";

export const metadata: Metadata = { title: "Thông báo bài mới", robots: { index: false, follow: false } };

export default async function NotifyPage({ searchParams }: { searchParams: Promise<{ action?: string; token?: string }> }) {
  const { action, token } = await searchParams;
  return (
    <main id="main" className="max-w-xl mx-auto px-4 pb-20 pt-16">
      <NotifyAction action={action === "unsubscribe" ? "unsubscribe" : "confirm"} token={token ?? ""} />
    </main>
  );
}
