"use client";

import { useEffect, useState } from "react";

export type Me = { id: number; email: string; name: string; picture: string; isAdmin: boolean };

/** Người dùng hiện tại (cookie phiên HttpOnly, hỏi /api/auth/me). undefined = đang tải, null = chưa đăng nhập. */
export function useMe() {
  const [me, setMe] = useState<Me | null | undefined>(undefined);
  useEffect(() => {
    fetch("/api/auth/me", { credentials: "same-origin" })
      .then((r) => r.json())
      .then((d) => setMe(d.user))
      .catch(() => setMe(null));
  }, []);
  return me;
}

export const loginHref = (next: string) => `/api/auth/google?next=${encodeURIComponent(next)}`;

export async function logout() {
  await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" });
  window.location.reload();
}
