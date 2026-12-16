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

/** Mở popup đăng nhập (AuthButton ở header lắng nghe). */
export const openLogin = () => window.dispatchEvent(new Event("open-login"));

export const loginHref = (next: string) => `/api/auth/google?next=${encodeURIComponent(next)}`;

export async function logout() {
  await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" });
  window.location.reload();
}

/** fetch JSON cùng origin kèm cookie; ném Error(message) nếu API trả lỗi. */
export async function api<T = unknown>(url: string, method = "GET", body?: unknown): Promise<T> {
  const r = await fetch(url, { method, credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || "Có lỗi, thử lại sau");
  return d as T;
}
