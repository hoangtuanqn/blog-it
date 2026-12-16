"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { api, logout, openLogin, useMe } from "@/lib/auth";
import { categoryLabel } from "@/lib/format";
import { getSaved, setSaved } from "@/lib/saved";
import type { Post } from "@/lib/types";
import { toast } from "@/lib/toast";
import { track } from "@/lib/track";
import { LoginModal } from "./LoginModal";

/** Nút đăng nhập Google, hoặc avatar + menu đăng xuất khi đã đăng nhập. */
export function AuthButton() {
  const me = useMe();
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [login, setLogin] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  // đóng menu khi bấm ra ngoài hoặc nhấn Esc
  useEffect(() => {
    if (!open) return;
    const out = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", out);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", out); document.removeEventListener("keydown", esc); };
  }, [open]);

  useEffect(() => {
    // mobile (dưới 768px) sang trang riêng, màn hình lớn mở popup
    const o = () => (matchMedia("(max-width: 767px)").matches ? router.push(`/dang-nhap?next=${encodeURIComponent(location.pathname + location.search)}`) : setLogin(true));
    window.addEventListener("open-login", o);
    return () => window.removeEventListener("open-login", o);
  }, [router]);

  useEffect(() => {
    const q = new URLSearchParams(location.search);
    if (q.get("login") === "error") toast(`Đăng nhập không thành công (mã: ${q.get("reason") ?? "unknown"})`);
  }, []);

  // đã đăng nhập: gộp bài lưu của trình duyệt lên tài khoản, rồi lấy danh sách từ DB làm chuẩn (mỗi tab một lần)
  useEffect(() => {
    if (me === undefined) return;
    if (!me) return localStorage.removeItem("authed");
    localStorage.setItem("authed", "1");
    const w = sessionStorage.getItem("welcome");
    if (w) {
      sessionStorage.removeItem("welcome");
      track(w === "register" ? "sign_up" : "login");
      toast(w === "register" ? "Đã tạo tài khoản. Kiểm tra email để xác minh nhé." : `Đã đăng nhập, chào ${me.name}`);
    }
    if (sessionStorage.getItem("saved-synced")) return;
    sessionStorage.setItem("saved-synced", "1");
    api("/api/me/saved/sync", "POST", { ids: getSaved().map((x) => x.id) })
      .then(() => api<{ items: Post[] }>("/api/me/saved"))
      .then((d) => setSaved(d.items.map((p) => ({ id: p.id, title: p.title, url: `/${p.slug}`, cat: categoryLabel(p.category) }))))
      .catch(() => {});
  }, [me]);

  if (me === undefined) return <span className="w-9 h-9" aria-hidden="true" />;
  if (!me)
    return (
      <>
        <button type="button" onClick={openLogin} aria-label="Đăng nhập" className="inline-flex h-9 w-9 sm:w-auto shrink-0 items-center justify-center whitespace-nowrap rounded-full border border-line sm:px-4 text-sm font-medium text-muted hover:border-accent hover:text-accent transition">
          <svg className="sm:hidden" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0" /></svg>
          <span className="hidden sm:inline">Đăng nhập</span>
        </button>
        {login && <LoginModal next={path} onClose={() => setLogin(false)} />}
      </>
    );
  return (
    <div ref={box} className="relative">
      <button type="button" aria-label={`Tài khoản của ${me.name}`} aria-expanded={open} onClick={() => setOpen(!open)} className="w-9 h-9 overflow-hidden rounded-full ring-1 ring-line bg-card">
        {/* ảnh Google, không qua next/image để khỏi cấu hình domain */}
        {me.picture ? <img src={me.picture} alt="" referrerPolicy="no-referrer" className="w-full h-full object-cover" /> : <span className="text-sm font-semibold">{me.name.slice(0, 1)}</span>}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-56 rounded-xl border border-line bg-bg shadow-lg p-2 text-sm">
          <p className="px-3 py-2 font-medium truncate">{me.name}</p>
          {[["/danh-cho-ban", "Dành cho bạn"], ["/tai-khoan", "Tài khoản và hoạt động"], ...(me.isAdmin ? [["/admin", "Quản trị bình luận"]] : [])].map(([href, label]) => (
            <Link key={href} href={href} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2 text-muted hover:bg-card hover:text-fg">{label}</Link>
          ))}
          <button type="button" onClick={logout} className="w-full text-left rounded-lg px-3 py-2 text-muted hover:bg-card hover:text-fg">
            Đăng xuất
          </button>
        </div>
      )}
    </div>
  );
}
