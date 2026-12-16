"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/auth";
import { inp } from "./LoginModal";

const btn = "min-h-12 w-full rounded-xl bg-accent text-sm font-semibold text-onacc transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50";

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h1 className="font-display text-2xl font-bold">{title}</h1>
      <div className="mt-4 space-y-3 text-sm text-muted">{children}</div>
    </div>
  );
}

/** Gửi form JSON tới API, trả về trạng thái để các form dưới dùng chung. */
function useSubmit(path: string) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [done, setDone] = useState(false);
  async function send(body: unknown) {
    setBusy(true); setErr("");
    try { await api(path, "POST", body); setDone(true); } catch (x) { setErr((x as Error).message); }
    setBusy(false);
  }
  return { busy, err, done, send };
}

export function ForgotForm() {
  const { busy, err, done, send } = useSubmit("/api/auth/forgot");
  if (done) return <Card title="Kiểm tra email của bạn"><p>Nếu email này có tài khoản đặt mật khẩu, mình đã gửi liên kết đặt lại (dùng được trong 1 giờ). Tài khoản đăng nhập bằng Google hoặc GitHub thì không có mật khẩu để đặt lại.</p></Card>;
  return (
    <Card title="Quên mật khẩu">
      <p>Nhập email đã đăng ký, mình gửi liên kết để đặt mật khẩu mới.</p>
      <form onSubmit={(e) => { e.preventDefault(); send(Object.fromEntries(new FormData(e.currentTarget))); }} className="space-y-3">
        <input name="email" type="email" required autoComplete="email" placeholder="Email" aria-label="Email" className={inp} />
        {err && <p role="alert" className="text-red-600">{err}</p>}
        <button disabled={busy} className={btn}>{busy ? "Đang gửi…" : "Gửi liên kết"}</button>
      </form>
    </Card>
  );
}

export function ResetForm({ token }: { token: string }) {
  const { busy, err, done, send } = useSubmit("/api/auth/reset");
  const [show, setShow] = useState(false);
  if (done) return <Card title="Đã đổi mật khẩu"><p>Bạn đã bị đăng xuất khỏi các thiết bị cũ. Đăng nhập lại bằng mật khẩu mới nhé.</p><Link href="/dang-nhap" className="font-semibold text-accent hover:underline">Đăng nhập</Link></Card>;
  return (
    <Card title="Đặt mật khẩu mới">
      <form onSubmit={(e) => { e.preventDefault(); send({ token, password: new FormData(e.currentTarget).get("password") }); }} className="space-y-3">
        <input name="password" type={show ? "text" : "password"} required minLength={8} autoComplete="new-password" placeholder="Mật khẩu mới (từ 8 ký tự)" aria-label="Mật khẩu mới" className={inp} />
        <label className="flex items-center gap-2"><input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} /> Hiện mật khẩu</label>
        {err && <p role="alert" className="text-red-600">{err} <Link href="/quen-mat-khau" className="font-semibold text-accent hover:underline">Gửi liên kết mới</Link></p>}
        <button disabled={busy || !token} className={btn}>{busy ? "Đang lưu…" : "Lưu mật khẩu"}</button>
      </form>
    </Card>
  );
}

export function VerifyView({ token }: { token: string }) {
  const [state, setState] = useState<"loading" | "ok" | string>("loading");
  useEffect(() => {
    api("/api/auth/verify", "POST", { token }).then(() => setState("ok")).catch((e: Error) => setState(e.message));
  }, [token]);
  if (state === "loading") return <Card title="Đang xác minh…"><p>Chờ một chút.</p></Card>;
  if (state === "ok") return <Card title="Đã xác minh email"><p>Cảm ơn bạn, tài khoản đã được xác minh.</p><Link href="/" className="font-semibold text-accent hover:underline">Về trang chủ</Link></Card>;
  return <Card title="Không xác minh được"><p>{state}</p><Link href="/" className="font-semibold text-accent hover:underline">Về trang chủ</Link></Card>;
}
