"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/auth";
import { toast } from "@/lib/toast";

type State = { status: "off" | "pending" | "active"; topics: string[]; email: string };
type Tag = { name: string; count: number };

/** Nhận email khi có bài mới theo chủ đề: mặc định tắt, phải tự tick, rồi bấm link xác nhận trong email. */
export function NotifySettings() {
  const [st, setSt] = useState<State | null>(null);
  const [tags, setTags] = useState<Tag[]>([]);
  const [on, setOn] = useState(false);
  const [pick, setPick] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<State>("/api/me/notify").then((s) => { setSt(s); setOn(s.status !== "off"); setPick(s.topics); }).catch(() => {});
    api<{ items: Tag[] }>("/api/tags").then((d) => setTags(d.items)).catch(() => {});
  }, []);

  async function save(resend = false) {
    setBusy(true);
    try {
      const s = await api<Omit<State, "email">>("/api/me/notify", "PUT", { enabled: on, topics: pick, resend });
      setSt((o) => ({ ...s, email: o?.email ?? "" }));
      toast(!on ? "Đã tắt thông báo" : s.status === "pending" ? "Đã gửi email xác nhận, hãy kiểm tra hộp thư" : "Đã lưu chủ đề");
    } catch (e) { toast((e as Error).message); }
    setBusy(false);
  }

  if (!st) return null;
  const toggle = (t: string) => setPick((p) => (p.includes(t) ? p.filter((x) => x !== t) : [...p, t]));
  const dirty = on !== (st.status !== "off") || pick.slice().sort().join() !== st.topics.slice().sort().join();

  return (
    <section aria-label="Thông báo bài mới" className="mt-10">
      <h2 className="text-xl font-bold">Thông báo bài mới</h2>
      <label className="mt-4 flex items-start gap-3 text-sm">
        <input type="checkbox" checked={on} onChange={(e) => setOn(e.target.checked)} className="mt-1 h-4 w-4 accent-[rgb(var(--accent))]" />
        <span>Gửi email cho mình khi có bài mới thuộc chủ đề mình chọn. Tối đa mỗi tuần một email, tới <b>{st.email}</b>, hủy được bất cứ lúc nào.</span>
      </label>
      {on && (
        <div className="mt-4">
          <p className="text-sm text-muted">Chọn chủ đề bạn quan tâm:</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {tags.map((t) => (
              <button key={t.name} type="button" aria-pressed={pick.includes(t.name)} onClick={() => toggle(t.name)} className={`rounded-full border px-3 py-1 text-sm transition ${pick.includes(t.name) ? "border-accent bg-accent text-onacc" : "border-line text-muted hover:border-accent hover:text-accent"}`}>{t.name}</button>
            ))}
          </div>
        </div>
      )}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => save()} disabled={busy || !dirty || (on && !pick.length)} aria-busy={busy} className="rounded-full bg-accent px-5 py-2 text-sm font-semibold text-onacc">Lưu</button>
        {st.status === "pending" && !dirty && (
          <>
            <span className="text-sm text-amber-600">Đang chờ bạn bấm link xác nhận trong email.</span>
            <button type="button" onClick={() => save(true)} disabled={busy} className="text-sm text-accent underline">Gửi lại email</button>
          </>
        )}
        {st.status === "active" && !dirty && <span className="text-sm text-green-700">Đang bật</span>}
      </div>
    </section>
  );
}
