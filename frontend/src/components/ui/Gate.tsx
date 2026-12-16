"use client";

import type { ReactNode } from "react";
import { LinesSkeleton } from "./Skeleton";
import { openLogin, useMe, type Me } from "@/lib/auth";

/** Trang cần đăng nhập: đang tải / chưa đăng nhập / không đủ quyền / hiển thị nội dung. */
export function Gate({ admin, children }: { admin?: boolean; children: (me: Me) => ReactNode }) {
  const me = useMe();
  if (me === undefined) return <LinesSkeleton />;
  if (!me)
    return (
      <p className="rounded-xl border border-line bg-card px-4 py-3 text-sm text-muted">
        <button type="button" onClick={openLogin} className="font-semibold text-accent hover:underline">Đăng nhập</button> để xem trang này.
      </p>
    );
  if (admin && !me.isAdmin) return <p className="text-muted">Bạn không có quyền xem trang này.</p>;
  return <>{children(me)}</>;
}
