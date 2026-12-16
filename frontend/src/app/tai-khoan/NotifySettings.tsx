"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/auth";
import { toast } from "@/lib/toast";

type State = { status: "off" | "active"; topics: string[]; email: string };
type Tag = { name: string; count: number };

const ico = { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const Bell = () => <svg {...ico} aria-hidden><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0" /></svg>;
const Check = () => <svg {...ico} width={14} height={14} strokeWidth={3} aria-hidden><path d="M20 6 9 17l-5-5" /></svg>;

/** Nhận email bài mới theo chủ đề: công tắc, chọn chủ đề bằng chip, trạng thái rõ ràng. Mặc định tắt, không cần xác nhận lại qua email vì đã đăng nhập. */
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

  async function save() {
    setBusy(true);
    try {
      const s = await api<Omit<State, "email">>("/api/me/notify", "PUT", { enabled: on, topics: pick });
      setSt((o) => ({ ...s, email: o?.email ?? "" }));
      toast(!on ? "Đã tắt thông báo" : "Đã bật, bài mới sẽ được gửi vào sáng thứ Hai");
    } catch (e) { toast((e as Error).message); }
    setBusy(false);
  }

  if (!st) return <div className="mt-10 h-40 animate-pulse rounded-2xl border border-line bg-card" aria-hidden />;

  const toggle = (t: string) => setPick((p) => (p.includes(t) ? p.filter((x) => x !== t) : [...p, t]));
  const dirty = on !== (st.status !== "off") || pick.slice().sort().join() !== st.topics.slice().sort().join();
  const allOn = tags.length > 0 && pick.length === tags.length;

  return (
    <section aria-label="Thông báo bài mới" className="mt-10 overflow-hidden rounded-2xl border border-line bg-bg">
      <div className="flex items-start gap-4 p-5">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-accent/10 text-accent"><Bell /></span>
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-bold">Nhận bài mới qua email</h2>
          <p className="mt-0.5 text-sm text-muted">Chọn chủ đề bạn quan tâm, mình gửi tối đa <b className="text-fg">một email mỗi tuần</b> tới <b className="break-words text-fg">{st.email}</b>. Hủy bất cứ lúc nào.</p>
        </div>
        <button type="button" role="switch" aria-checked={on} aria-label="Bật thông báo bài mới" onClick={() => setOn(!on)} className={`relative mt-1 h-6 w-11 shrink-0 rounded-full transition ${on ? "bg-accent" : "bg-line"}`}>
          <span className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${on ? "translate-x-5" : ""}`} />
        </button>
      </div>

      {on && (
        <div className="border-t border-line px-5 pb-5 pt-4">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium">Chủ đề {pick.length ? <span className="font-normal text-muted">· đã chọn {pick.length}</span> : null}</span>
            <button type="button" onClick={() => setPick(allOn ? [] : tags.map((t) => t.name))} className="text-accent hover:underline">{allOn ? "Bỏ chọn hết" : "Chọn tất cả"}</button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {tags.map((t) => {
              const sel = pick.includes(t.name);
              return (
                <button key={t.name} type="button" aria-pressed={sel} onClick={() => toggle(t.name)} className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition ${sel ? "border-accent bg-accent/10 font-medium text-accent" : "border-line text-muted hover:border-accent/60 hover:text-fg"}`}>
                  {sel && <Check />}{t.name}<span className="text-xs opacity-60">{t.count}</span>
                </button>
              );
            })}
          </div>
          {!pick.length && <p className="mt-3 text-sm text-amber-600">Chọn ít nhất một chủ đề để nhận thông báo.</p>}
        </div>
      )}

      {st.status === "active" && !dirty && (
        <div className="flex items-center gap-2 border-t border-green-600/30 bg-green-600/10 px-5 py-3 text-sm text-green-700 dark:text-green-400">
          <Check /> Đang bật. Bài mới thuộc {st.topics.length} chủ đề bạn chọn sẽ được gửi vào sáng thứ Hai, mỗi tuần tối đa một email.
        </div>
      )}

      {dirty && (
        <div className="flex items-center justify-end gap-3 border-t border-line bg-card px-5 py-3">
          <button type="button" onClick={() => { setOn(st.status !== "off"); setPick(st.topics); }} disabled={busy} className="rounded-full px-4 py-2 text-sm text-muted hover:text-fg">Hủy thay đổi</button>
          <button type="button" onClick={save} disabled={busy || (on && !pick.length)} aria-busy={busy} className="rounded-full bg-accent px-5 py-2 text-sm font-semibold text-onacc">{on ? "Lưu thay đổi" : "Tắt thông báo"}</button>
        </div>
      )}
    </section>
  );
}
