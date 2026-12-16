"use client";

import { useEffect, useState } from "react";
import { getSaved, toggleSaved, type SavedItem } from "@/lib/saved";
import { toast } from "@/lib/toast";
import { track } from "@/lib/track";

/** Nút "Lưu đọc sau" (localStorage). Dùng được ở mọi trang có bài. */
export function SaveButton({ item }: { item: SavedItem }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const read = () => setOn(getSaved().some((x) => x.id === item.id));
    read();
    window.addEventListener("saved-change", read);
    return () => window.removeEventListener("saved-change", read);
  }, [item.id]);

  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => {
        const on = toggleSaved(item);
        if (on) track("save_post", { post: item.url });
        toast(on ? "Đã lưu để đọc sau" : "Đã bỏ khỏi danh sách đã lưu");
      }}
      className={`ml-auto inline-flex min-h-11 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition hover:border-accent hover:text-accent ${on ? "text-accent border-accent" : "border-line text-muted"}`}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M6 3h12v18l-6-4-6 4V3Z" />
      </svg>
      <span>{on ? "Đã lưu" : "Lưu đọc sau"}</span>
    </button>
  );
}
