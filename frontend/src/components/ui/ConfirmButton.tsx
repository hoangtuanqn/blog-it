"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Nút mở popup xác nhận (hộp thoại modal gốc của trình duyệt: có nền mờ, khóa focus, Esc để hủy).
 * Hành động phá hủy thì nút xác nhận tô màu đỏ; Enter/Esc/bấm nền đều hoạt động như người dùng mong đợi.
 */
export function ConfirmButton({
  label,
  title = "Xác nhận",
  question = "Bạn chắc chắn chứ?",
  confirmLabel = "Xóa",
  danger = true,
  onConfirm,
  className = "hover:text-accent",
}: {
  label: string;
  title?: string;
  question?: string;
  confirmLabel?: string;
  danger?: boolean;
  onConfirm: () => void | Promise<unknown>;
  className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className}>
        {label}
      </button>
      {open && (
        <dialog
          ref={ref}
          onClose={() => setOpen(false)}
          onClick={(e) => e.target === ref.current && setOpen(false)} // bấm nền mờ = hủy
          aria-labelledby="cfm-title"
          className="m-auto w-[min(92vw,26rem)] rounded-2xl border border-line bg-bg p-6 text-fg shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-sm"
        >
          <h2 id="cfm-title" className="font-display text-lg font-bold">{title}</h2>
          <p className="mt-2 text-sm text-muted">{question}</p>
          <div className="mt-6 flex justify-end gap-3 text-sm">
            <button type="button" autoFocus onClick={() => setOpen(false)} className="min-h-11 rounded-full border border-line px-5 font-medium text-muted transition hover:border-accent hover:text-fg">
              Hủy
            </button>
            <button
              type="button"
              onClick={() => { setOpen(false); onConfirm(); }}
              className={`min-h-11 rounded-full px-5 font-semibold transition hover:opacity-90 ${danger ? "bg-red-600 text-white" : "bg-accent text-onacc"}`}
            >
              {confirmLabel}
            </button>
          </div>
        </dialog>
      )}
    </>
  );
}
