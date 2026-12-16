"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { loginHref, useMe } from "@/lib/auth";
import { toast } from "@/lib/toast";

type Item = { id: number; body: string; createdAt: string; author: { name: string; picture: string }; mine: boolean; replies?: Item[] };

const MAX = 1000;

async function call(url: string, method: string, body?: unknown) {
  const r = await fetch(url, { method, credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || "Có lỗi, thử lại sau");
  return d;
}

function Form({ slug, parentId, onDone, autoFocus }: { slug: string; parentId?: number; onDone: () => void; autoFocus?: boolean }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await call(`/api/posts/${slug}/comments`, "POST", { body: text, parentId });
      setText("");
      onDone();
    } catch (err) {
      toast((err as Error).message);
    }
    setBusy(false);
  }
  return (
    <form onSubmit={submit} className="space-y-2">
      <textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={MAX} rows={3} autoFocus={autoFocus} required placeholder={parentId ? "Viết câu trả lời…" : "Bạn nghĩ gì về bài viết?"} className="w-full rounded-xl border border-line bg-card px-4 py-3 text-sm outline-none focus:border-accent" />
      <div className="flex items-center justify-between text-xs text-muted">
        <span>{text.length}/{MAX}</span>
        <button type="submit" disabled={busy || !text.trim()} className="rounded-full bg-accent text-onacc font-semibold px-5 py-2 text-sm disabled:opacity-50">Gửi</button>
      </div>
    </form>
  );
}

function Row({ c, slug, signedIn, reload, canReply }: { c: Item; slug: string; signedIn: boolean; reload: () => void; canReply: boolean }) {
  const [replying, setReplying] = useState(false);
  const act = (fn: () => Promise<unknown>, ok: string) => fn().then(() => { toast(ok); reload(); }).catch((e) => toast(e.message));
  return (
    <li className="py-4">
      <div className="flex gap-3">
        {c.author.picture ? <img src={c.author.picture} alt="" referrerPolicy="no-referrer" className="w-8 h-8 rounded-full shrink-0" /> : <span className="w-8 h-8 rounded-full bg-card shrink-0" />}
        <div className="min-w-0 flex-1">
          <p className="text-sm"><strong>{c.author.name}</strong> <span className="text-muted text-xs">{c.createdAt.slice(0, 10).split("-").reverse().join("/")}</span></p>
          {/* văn bản thuần: React tự escape, không render HTML */}
          <p className="mt-1 text-sm whitespace-pre-wrap break-words">{c.body}</p>
          {signedIn && (
            <div className="mt-2 flex gap-4 text-xs text-muted">
              {canReply && <button type="button" onClick={() => setReplying(!replying)} className="hover:text-accent">Trả lời</button>}
              {c.mine ? (
                <button type="button" onClick={() => act(() => call(`/api/comments/${c.id}`, "DELETE"), "Đã xóa bình luận")} className="hover:text-accent">Xóa</button>
              ) : (
                <button type="button" onClick={() => act(() => call(`/api/comments/${c.id}/report`, "POST", {}), "Đã gửi báo cáo")} className="hover:text-accent">Báo cáo</button>
              )}
            </div>
          )}
          {replying && <div className="mt-3"><Form slug={slug} parentId={c.id} autoFocus onDone={() => { setReplying(false); reload(); }} /></div>}
          {!!c.replies?.length && (
            <ul className="mt-2 border-l border-line pl-4">
              {c.replies.map((r) => <Row key={r.id} c={r} slug={slug} signedIn={signedIn} reload={reload} canReply={false} />)}
            </ul>
          )}
        </div>
      </div>
    </li>
  );
}

/** Bình luận dưới bài: xem công khai, viết/trả lời/xóa/báo cáo cần đăng nhập Google. */
export function Comments({ slug }: { slug: string }) {
  const me = useMe();
  const path = usePathname();
  const [items, setItems] = useState<Item[]>([]);
  const [total, setTotal] = useState(0);
  const load = useCallback(() => {
    fetch(`/api/posts/${slug}/comments`, { credentials: "same-origin" })
      .then((r) => r.json())
      .then((d) => { setItems(d.items ?? []); setTotal(d.total ?? 0); })
      .catch(() => {});
  }, [slug]);
  useEffect(load, [load]);

  return (
    <section id="binh-luan" className="mt-12">
      <h2 className="text-xl font-bold">Bình luận{total ? ` (${total})` : ""}</h2>
      <div className="mt-4">
        {me ? <Form slug={slug} onDone={load} /> : me === null ? (
          <p className="rounded-xl border border-line bg-card px-4 py-3 text-sm text-muted">
            <a href={loginHref(path)} className="font-semibold text-accent hover:underline">Đăng nhập bằng Google</a> để bình luận và trả lời.
          </p>
        ) : null}
      </div>
      <ul className="mt-4 divide-y divide-line">
        {items.map((c) => <Row key={c.id} c={c} slug={slug} signedIn={!!me} reload={load} canReply />)}
      </ul>
      {!items.length && <p className="mt-4 text-sm text-muted">Chưa có bình luận nào.</p>}
    </section>
  );
}
