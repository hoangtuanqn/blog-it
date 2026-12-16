"use client";

import { useState } from "react";

/** Nút hai bước: bấm lần một hỏi lại ngay tại chỗ, lần hai mới chạy (không dùng hộp thoại của trình duyệt). */
export function ConfirmButton({ label, question = "Chắc chắn?", confirmLabel = "Xóa", onConfirm, className = "hover:text-accent" }: { label: string; question?: string; confirmLabel?: string; onConfirm: () => void | Promise<unknown>; className?: string }) {
  const [asking, setAsking] = useState(false);
  if (!asking)
    return (
      <button type="button" onClick={() => setAsking(true)} className={className}>
        {label}
      </button>
    );
  return (
    <span role="alertdialog" aria-label={question} className="inline-flex items-center gap-2">
      <span className="text-fg">{question}</span>
      <button type="button" autoFocus onClick={() => { setAsking(false); onConfirm(); }} className="font-semibold text-accent hover:underline">{confirmLabel}</button>
      <button type="button" onClick={() => setAsking(false)} className="hover:text-fg">Hủy</button>
    </span>
  );
}
