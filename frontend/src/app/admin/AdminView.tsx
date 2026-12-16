"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { Gate } from "@/components/ui/Gate";
import { handleCopyClick, renderComment } from "@/lib/commentMarkdown";
import { api } from "@/lib/auth";
import { toast } from "@/lib/toast";

type Report = { id: number; body: string; status: string; slug: string; name: string; reports: number; lastReportAt: string };

function Reports() {
  const [items, setItems] = useState<Report[] | null>(null);
  const load = useCallback(() => { api<{ items: Report[] }>("/api/admin/reports").then((d) => setItems(d.items)).catch(() => setItems([])); }, []);
  useEffect(load, [load]);
  const run = (p: Promise<unknown>, ok: string) => p.then(() => { toast(ok); load(); }).catch((e) => toast(e.message));

  if (!items) return <p className="text-muted">Đang tải…</p>;
  if (!items.length) return <p className="text-muted">Chưa có bình luận nào bị báo cáo.</p>;
  return (
    <ul className="divide-y divide-line">
      {items.map((c) => (
        <li key={c.id} className="py-4 text-sm">
          <div className="cmt" onClick={handleCopyClick} dangerouslySetInnerHTML={{ __html: renderComment(c.body) }} />
          <p className="mt-1 text-xs text-muted">
            {c.name} · {c.reports} báo cáo · <Link href={`/${c.slug}#binh-luan`} className="hover:text-accent">Xem bài</Link>
            {c.status === "hidden" && <span className="ml-2 rounded bg-line px-1.5 py-0.5">Đang ẩn</span>}
          </p>
          <p className="mt-2 flex flex-wrap gap-4 text-xs text-muted">
            {c.status === "hidden" ? (
              <button type="button" onClick={() => run(api(`/api/admin/comments/${c.id}/status`, "POST", { status: "visible" }), "Đã hiện lại")} className="hover:text-accent">Hiện lại</button>
            ) : (
              <ConfirmButton label="Ẩn" title="Ẩn bình luận" question="Bình luận sẽ không còn hiện công khai, bạn có thể hiện lại sau." confirmLabel="Ẩn" danger={false} onConfirm={() => run(api(`/api/admin/comments/${c.id}/status`, "POST", { status: "hidden" }), "Đã ẩn bình luận")} />
            )}
            <button type="button" onClick={() => run(api(`/api/admin/comments/${c.id}/dismiss`, "POST", {}), "Đã bỏ qua báo cáo")} className="hover:text-accent">Bỏ qua báo cáo</button>
            <ConfirmButton label="Xóa hẳn" title="Xóa hẳn bình luận" question="Bình luận và các trả lời của nó sẽ bị xóa vĩnh viễn." onConfirm={() => run(api(`/api/comments/${c.id}`, "DELETE"), "Đã xóa bình luận")} />
          </p>
        </li>
      ))}
    </ul>
  );
}

export function AdminView() {
  return <Gate admin>{() => <Reports />}</Gate>;
}
