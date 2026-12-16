"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { SearchBox, type SearchData } from "./SearchBox";

/** Nút tìm kiếm + ô tìm kiếm mở ra dưới header (chỉ dưới md); điều hướng đã chuyển xuống BottomNav. */
export function MobileNav({ part, search }: { part: "button" | "panel"; search?: SearchData }) {
  return part === "button" ? <BurgerButton /> : <Panel search={search!} />;
}

// Hai phần nằm ở hai chỗ khác nhau trong header nên chia sẻ trạng thái bằng sự kiện.
function BurgerButton() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = (e: Event) => setOpen((e as CustomEvent<boolean>).detail);
    window.addEventListener("mnav", on);
    return () => window.removeEventListener("mnav", on);
  }, []);
  return (
    <button
      id="burger"
      type="button"
      aria-label="Tìm kiếm"
      aria-expanded={open}
      onClick={() => window.dispatchEvent(new CustomEvent("mnav", { detail: !open }))}
      className="md:hidden w-9 h-9 grid place-items-center rounded-full text-muted hover:bg-card"
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" />
      </svg>
    </button>
  );
}

function Panel({ search }: { search: SearchData }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => {
    const on = (e: Event) => setOpen((e as CustomEvent<boolean>).detail);
    window.addEventListener("mnav", on);
    return () => window.removeEventListener("mnav", on);
  }, []);
  useEffect(() => {
    window.dispatchEvent(new CustomEvent("mnav", { detail: false })); // đổi trang thì đóng menu
  }, [pathname]);
  return (
    <nav id="mnav" aria-label="Tìm kiếm" className={`${open ? "" : "hidden"} md:hidden border-t border-line bg-bg px-4 pb-3 text-sm font-medium`}>
      <SearchBox data={search} formClassName="md:hidden py-3" inputClassName="w-full rounded-full bg-card border border-line px-4 py-2.5 outline-none focus:border-accent" />
    </nav>
  );
}
