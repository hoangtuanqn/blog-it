"use client";

import { useEffect, useRef, useState } from "react";
import { api, loginHref } from "@/lib/auth";

const inp = "w-full min-h-11 rounded-lg border border-line bg-card px-3 text-sm text-fg outline-none transition focus:border-accent";
const social = "flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-line text-sm font-medium transition hover:border-accent hover:text-accent";

/** Popup đăng nhập: trái là form (Google, GitHub, email + mật khẩu), phải là ảnh. Mở bằng sự kiện "open-login". */
export function LoginModal({ next, onClose }: { next: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [mode, setMode] = useState<"login" | "register">("login");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => { ref.current?.showModal(); }, []);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setBusy(true); setErr("");
    try {
      await api(`/api/auth/${mode}`, "POST", f);
      window.location.reload();
    } catch (x) { setErr((x as Error).message); setBusy(false); }
  }

  return (
    <dialog ref={ref} onClose={onClose} onClick={(e) => e.target === ref.current && onClose()} aria-labelledby="login-title"
      className="m-auto w-[min(94vw,52rem)] overflow-hidden rounded-2xl border border-line bg-bg p-0 text-fg shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-sm">
      <div className="grid md:grid-cols-2">
        <div className="relative p-6 sm:p-8">
          <button type="button" onClick={onClose} aria-label="Đóng" className="absolute right-3 top-3 grid h-11 w-11 place-items-center rounded-full text-muted transition hover:bg-card hover:text-fg">✕</button>
          <h2 id="login-title" className="font-display text-xl font-bold">{mode === "login" ? "Đăng nhập" : "Tạo tài khoản"}</h2>
          <p className="mt-1 text-sm text-muted">Lưu bài, bình luận và nhận bài mới theo chủ đề.</p>
          <div className="mt-5 space-y-2">
            <a href={loginHref(next)} className={social}>Tiếp tục với Google</a>
            <a href={`/api/auth/github?next=${encodeURIComponent(next)}`} className={social}>Tiếp tục với GitHub</a>
          </div>
          <p className="my-4 text-center text-xs text-muted">hoặc dùng email</p>
          <form onSubmit={submit} className="space-y-3">
            {mode === "register" && <input name="name" required maxLength={60} autoComplete="name" placeholder="Tên hiển thị" aria-label="Tên hiển thị" className={inp} />}
            <input name="email" type="email" required autoComplete="email" placeholder="Email" aria-label="Email" className={inp} />
            <input name="password" type="password" required minLength={mode === "register" ? 8 : 1} autoComplete={mode === "login" ? "current-password" : "new-password"} placeholder={mode === "register" ? "Mật khẩu (từ 8 ký tự)" : "Mật khẩu"} aria-label="Mật khẩu" className={inp} />
            {err && <p role="alert" className="text-sm text-red-600">{err}</p>}
            <button disabled={busy} className="min-h-11 w-full rounded-full bg-accent text-sm font-semibold text-onacc transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50">
              {busy ? "Đang gửi…" : mode === "login" ? "Đăng nhập" : "Đăng ký"}
            </button>
          </form>
          <p className="mt-4 text-center text-sm text-muted">
            {mode === "login" ? "Chưa có tài khoản?" : "Đã có tài khoản?"}{" "}
            <button type="button" onClick={() => { setMode(mode === "login" ? "register" : "login"); setErr(""); }} className="font-semibold text-accent hover:underline">
              {mode === "login" ? "Đăng ký" : "Đăng nhập"}
            </button>
          </p>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/assets/login-art.svg" alt="" className="hidden h-full w-full object-cover md:block" />
      </div>
    </dialog>
  );
}
