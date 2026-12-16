"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { loginHref, logout, useMe } from "@/lib/auth";
import { getSaved } from "@/lib/saved";
import { toast } from "@/lib/toast";

/** Nút đăng nhập Google, hoặc avatar + menu đăng xuất khi đã đăng nhập. */
export function AuthButton() {
  const me = useMe();
  const path = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const q = new URLSearchParams(location.search);
    if (q.get("login") === "error") toast(`Đăng nhập không thành công (mã: ${q.get("reason") ?? "unknown"})`);
  }, []);

  // once per tab session: upload the localStorage "saved" list so it follows the account
  useEffect(() => {
    if (!me || sessionStorage.getItem("saved-synced")) return;
    sessionStorage.setItem("saved-synced", "1");
    fetch("/api/me/saved/sync", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ids: getSaved().map((x) => x.id) }) }).catch(() => {});
  }, [me]);

  if (me === undefined) return <span className="w-9 h-9" aria-hidden="true" />;
  if (!me)
    return (
      <a href={loginHref(path)} className="inline-flex min-h-9 items-center rounded-full border border-line px-4 text-sm font-medium text-muted hover:border-accent hover:text-accent transition">
        Đăng nhập
      </a>
    );
  return (
    <div className="relative">
      <button type="button" aria-label={`Tài khoản của ${me.name}`} aria-expanded={open} onClick={() => setOpen(!open)} className="w-9 h-9 overflow-hidden rounded-full ring-1 ring-line bg-card">
        {/* ảnh Google, không qua next/image để khỏi cấu hình domain */}
        {me.picture ? <img src={me.picture} alt="" referrerPolicy="no-referrer" className="w-full h-full object-cover" /> : <span className="text-sm font-semibold">{me.name.slice(0, 1)}</span>}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-56 rounded-xl border border-line bg-bg shadow-lg p-2 text-sm">
          <p className="px-3 py-2 font-medium truncate">{me.name}</p>
          <button type="button" onClick={logout} className="w-full text-left rounded-lg px-3 py-2 text-muted hover:bg-card hover:text-fg">
            Đăng xuất
          </button>
        </div>
      )}
    </div>
  );
}
