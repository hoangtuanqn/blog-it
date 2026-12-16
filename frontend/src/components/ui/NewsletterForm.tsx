"use client";

import { useRef, useState } from "react";

type Props = {
  id: string; // tiền tố id cho input/message (nhiều form trên 1 trang)
  size?: "lg" | "sm";
  note?: string;
  track?: string;
  okMessage?: string;
};

/** Form nhận bản tin: kiểm tra email, honeypot, trạng thái đang gửi/thành công/lỗi (port từ legacy/site.js; chưa có API thật). */
export function NewsletterForm({ id, size = "lg", note, okMessage }: Props) {
  const ref = useRef<HTMLFormElement>(null);
  const [msg, setMsg] = useState<{ text: string; ok: boolean }>({ text: "", ok: true });
  const [busy, setBusy] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const pad = size === "lg" ? "py-3" : "py-2.5";

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (f.get("website")) return; // honeypot
    const email = String(f.get("email") ?? "").trim();
    if (!email) return setMsg({ text: "Bạn điền giúp mình đủ các ô bắt buộc nhé.", ok: false });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      setInvalid(true);
      return setMsg({ text: "Email chưa đúng định dạng, ví dụ: ban@email.com", ok: false });
    }
    setInvalid(false);
    setBusy(true);
    setMsg({ text: "", ok: true });
    try {
      await new Promise((r) => setTimeout(r, 700)); // giả lập mạng, chưa có endpoint đăng ký
      if (/fail/i.test(email)) throw new Error("demo");
      setMsg({ text: okMessage ?? "Gần xong rồi! Mở email và bấm xác nhận để hoàn tất đăng ký.", ok: true });
      ref.current?.reset();
    } catch {
      setMsg({ text: "Chưa gửi được, bạn thử lại sau ít phút nhé.", ok: false });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form ref={ref} onSubmit={onSubmit} noValidate className="w-full">
      {size === "lg" && (
        <label htmlFor={`${id}-email`} className="text-sm font-medium">
          Email của bạn
        </label>
      )}
      <div className={`${size === "lg" ? "mt-2" : "mt-3"} flex flex-col sm:flex-row gap-2`}>
        {size === "sm" && (
          <label htmlFor={`${id}-email`} className="sr-only">
            Email
          </label>
        )}
        <input
          id={`${id}-email`}
          type="email"
          name="email"
          required
          placeholder="ban@email.com"
          autoComplete="email"
          aria-invalid={invalid || undefined}
          aria-describedby={`${id}-msg`}
          className={`flex-1 min-w-0 rounded-md bg-bg border border-line px-4 ${pad} outline-none focus:border-accent aria-[invalid=true]:border-red-500`}
        />
        <button disabled={busy} className={`rounded-md bg-accent text-onacc font-semibold px-6 ${pad} hover:opacity-90 transition whitespace-nowrap`}>
          {busy ? "Đang gửi…" : "Đăng ký"}
        </button>
      </div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <p id={`${id}-msg`} role="status" aria-live="polite" className={`${size === "lg" ? "mt-3" : "mt-2"} text-sm min-h-5 ${msg.ok ? "text-accent" : "text-red-500"}`}>
        {msg.text}
      </p>
      {note && <p className="mt-1 text-xs text-muted">{note}</p>}
    </form>
  );
}
