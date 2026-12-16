"use client";

import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/auth";

/** Trang đích của link trong email: phải bấm nút (không tự chạy khi mở) để máy quét link của hộp thư không vô tình xác nhận/hủy. */
export function NotifyAction({ action, token }: { action: "confirm" | "unsubscribe"; token: string }) {
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");
  const confirm = action === "confirm";

  async function run() {
    setState("busy");
    try {
      await api(`/api/notify/${action}`, "POST", { token });
      setState("done");
    } catch (e) { setMsg((e as Error).message); setState("error"); }
  }

  if (state === "done") {
    return (
      <>
        <h1 className="font-display text-3xl font-extrabold">{confirm ? "Đã xác nhận" : "Đã hủy nhận email"}</h1>
        <p className="mt-3 text-muted">{confirm ? "Từ giờ bạn sẽ nhận email khi có bài mới theo chủ đề đã chọn, tối đa mỗi tuần một lần." : "Mình sẽ không gửi email bài mới cho bạn nữa. Bật lại bất cứ lúc nào ở trang Tài khoản."}</p>
        <Link href="/" className="mt-6 inline-block rounded-full bg-accent px-5 py-2 text-sm font-semibold text-onacc">Về trang chủ</Link>
      </>
    );
  }
  return (
    <>
      <h1 className="font-display text-3xl font-extrabold">{confirm ? "Xác nhận nhận email bài mới" : "Hủy nhận email bài mới"}</h1>
      <p className="mt-3 text-muted">{confirm ? "Bấm nút để xác nhận bạn muốn nhận email khi có bài mới." : "Bấm nút để ngừng nhận email bài mới."}</p>
      {state === "error" && <p role="alert" className="mt-3 text-red-600">{msg}</p>}
      <button type="button" onClick={run} disabled={state === "busy" || !token} aria-busy={state === "busy"} className="mt-6 rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-onacc">{confirm ? "Xác nhận" : "Hủy nhận email"}</button>
    </>
  );
}
