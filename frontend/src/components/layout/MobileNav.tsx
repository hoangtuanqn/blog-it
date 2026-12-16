"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { SearchBox, type SearchData } from "./SearchBox";

const LINKS = [
  ["/", "Bài viết"],
  ["/topics", "Chủ đề"],
  ["/series", "Series"],
  ["/saved", "Bài đã lưu"],
  ["/about", "Về mình"],
] as const;

/** Nút burger + panel menu mobile (hiện dưới thanh header; render qua fragment trong Header). */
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
      aria-label="Mở menu"
      aria-expanded={open}
      onClick={() => window.dispatchEvent(new CustomEvent("mnav", { detail: !open }))}
      className="lg:hidden w-9 h-9 grid place-items-center rounded-full text-muted hover:bg-card"
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M4 7h16M4 12h16M4 17h16" />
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
    <nav id="mnav" aria-label="Menu di động" className={`${open ? "" : "hidden"} lg:hidden max-h-[75dvh] overflow-y-auto border-t border-line bg-bg px-4 pb-4 text-sm font-medium`}>
      <SearchBox data={search} formClassName="md:hidden py-3" inputClassName="w-full rounded-full bg-card border border-line px-4 py-2.5 outline-none focus:border-accent" />
      {LINKS.map(([href, label]) => (
        <Link key={href} href={href} className="block py-3.5 border-b border-line">
          {label}
        </Link>
      ))}
      <Link href="/#newsletter" className="mt-4 block rounded-full bg-accent text-onacc text-center font-semibold py-2.5">
        Đăng ký nhận bài
      </Link>
    </nav>
  );
}
