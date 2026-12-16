"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { CommentEditor } from "@/components/post/CommentEditor";
import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { handleCopyClick, renderComment } from "@/lib/commentMarkdown";
import { api as call, loginHref, useMe } from "@/lib/auth";
import { toast } from "@/lib/toast";

type Item = { id: number; body: string; createdAt: string; author: { name: string; picture: string }; mine: boolean; replies?: Item[] };

function Form({ slug, parentId, onDone, autoFocus, max }: { slug: string; parentId?: number; onDone: () => void; autoFocus?: boolean; max: number }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit() {
    if (busy || !text.trim() || text.length > max) return;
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
    <form onSubmit={(e) => { e.preventDefault(); submit(); }} className="space-y-2">
      <CommentEditor value={text} onChange={setText} onSubmit={submit} max={max} autoFocus={autoFocus} placeholder={parentId ? "Viết câu trả lời…" : "Bạn nghĩ gì về bài viết? Có thể dán code trong khối ```"} />
      <div className="flex justify-end">
        <button type="submit" disabled={busy || !text.trim() || text.length > max} aria-busy={busy} className="rounded-full bg-accent px-5 py-2 text-sm font-semibold text-onacc transition hover:opacity-90">{busy ? "Đang gửi…" : "Gửi"}</button>
      </div>
    </form>
  );
}

function Row({ c, slug, signedIn, reload, canReply, max }: { c: Item; slug: string; signedIn: boolean; reload: () => void; canReply: boolean; max: number }) {
  const [replying, setReplying] = useState(false);
  const act = (fn: () => Promise<unknown>, ok: string) => fn().then(() => { toast(ok); reload(); }).catch((e) => toast(e.message));
  return (
    <li className="py-4">
      <div className="flex gap-3">
        {c.author.picture ? <img src={c.author.picture} alt="" referrerPolicy="no-referrer" className="w-8 h-8 rounded-full shrink-0" /> : <span className="w-8 h-8 rounded-full bg-card shrink-0" />}
        <div className="min-w-0 flex-1">
          <p className="text-sm"><strong>{c.author.name}</strong> <span className="text-muted text-xs">{c.createdAt.slice(0, 10).split("-").reverse().join("/")}</span></p>
          {/* HTML do lib/commentMarkdown.ts dựng: HTML thô bị escape, link chỉ http(s)/mailto, ảnh không render */}
          <div className="cmt mt-1 text-sm" dangerouslySetInnerHTML={{ __html: renderComment(c.body) }} />
          {signedIn && (
            <div className="mt-2 flex gap-4 text-xs text-muted">
              {canReply && <button type="button" onClick={() => setReplying(!replying)} className="hover:text-accent">Trả lời</button>}
              {c.mine ? (
                <ConfirmButton label="Xóa" title="Xóa bình luận" question={c.replies?.length ? `Bình luận này có ${c.replies.length} trả lời, tất cả sẽ bị xóa cùng. Không thể khôi phục.` : "Bình luận sẽ bị xóa vĩnh viễn, không thể khôi phục."} onConfirm={() => act(() => call(`/api/comments/${c.id}`, "DELETE"), "Đã xóa bình luận")} />
              ) : (
                <ConfirmButton label="Báo cáo" title="Báo cáo bình luận" question="Quản trị viên sẽ xem xét bình luận này." confirmLabel="Báo cáo" danger={false} onConfirm={() => act(() => call(`/api/comments/${c.id}/report`, "POST", {}), "Đã gửi báo cáo")} />
              )}
            </div>
          )}
          {replying && <div className="mt-3"><Form slug={slug} parentId={c.id} autoFocus max={max} onDone={() => { setReplying(false); reload(); }} /></div>}
          {!!c.replies?.length && (
            <ul className="mt-2 border-l border-line pl-4">
              {c.replies.map((r) => <Row key={r.id} c={r} slug={slug} signedIn={signedIn} reload={reload} canReply={false} max={max} />)}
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
  const [max, setMax] = useState(1000);
  const load = useCallback(() => {
    fetch(`/api/posts/${slug}/comments`, { credentials: "same-origin" })
      .then((r) => r.json())
      .then((d) => { setItems(d.items ?? []); setTotal(d.total ?? 0); if (d.max) setMax(d.max); })
      .catch(() => {});
  }, [slug]);
  useEffect(load, [load]);

  return (
    <section id="binh-luan" className="mt-12" onClick={handleCopyClick}>
      <h2 className="text-xl font-bold">Bình luận{total ? ` (${total})` : ""}</h2>
      <div className="mt-4">
        {me ? <Form slug={slug} onDone={load} max={max} /> : me === null ? (
          <p className="rounded-xl border border-line bg-card px-4 py-3 text-sm text-muted">
            <a href={loginHref(path)} className="font-semibold text-accent hover:underline">Đăng nhập bằng Google</a> để bình luận và trả lời.
          </p>
        ) : null}
      </div>
      <ul className="mt-4 divide-y divide-line">
        {items.map((c) => <Row key={c.id} c={c} slug={slug} signedIn={!!me} reload={load} canReply max={max} />)}
      </ul>
      {!items.length && <p className="mt-4 text-sm text-muted">Chưa có bình luận nào.</p>}
    </section>
  );
}
