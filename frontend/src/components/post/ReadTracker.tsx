"use client";

import { useEffect } from "react";
import { useMe } from "@/lib/auth";

/** Ghi lịch sử đọc cho người đã đăng nhập (dùng cho mục "Dành cho bạn"). Không render gì. */
export function ReadTracker({ slug }: { slug: string }) {
  const me = useMe();
  useEffect(() => {
    if (!me) return;
    fetch("/api/me/read", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug }) }).catch(() => {});
  }, [me, slug]);
  return null;
}
