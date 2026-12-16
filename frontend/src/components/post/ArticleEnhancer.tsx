"use client";

import { useEffect } from "react";
import { toast } from "@/lib/toast";

/**
 * Hành vi phía client cho trang bài (port từ script cuối legacy/post.html):
 * tiến độ đọc ở cột phải, tô mục đang đọc trong mục lục, nút sao chép code, tab ngôn ngữ, thanh chia sẻ mobile.
 * Phần tử #bar2/#pct/#left/.toc-link do TocSidebar render sẵn; ở đây chỉ cập nhật bằng DOM để khỏi re-render cả bài.
 */
export function ArticleEnhancer({ minutes }: { minutes: number }) {
  useEffect(() => {
    const art = document.querySelector<HTMLElement>(".article");
    if (!art) return;
    const links = [...document.querySelectorAll<HTMLAnchorElement>(".toc-link")];
    const heads = links.map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1))));
    const bar2 = document.getElementById("bar2");
    const pct = document.getElementById("pct");
    const left = document.getElementById("left");
    const mbar = document.getElementById("mbar");

    const onScroll = () => {
      const r = art.getBoundingClientRect();
      const total = art.offsetHeight - innerHeight * 0.6;
      const p = Math.min(1, Math.max(0, (-r.top + innerHeight * 0.2) / total));
      if (bar2) bar2.style.width = `${p * 100}%`;
      if (pct) pct.textContent = String(Math.round(p * 100));
      if (left) left.textContent = String(Math.max(0, Math.ceil(minutes * (1 - p))));
      let i = heads.findIndex((h) => h && h.getBoundingClientRect().top > 140);
      i = i < 0 ? heads.length - 1 : Math.max(0, i - 1);
      links.forEach((a, n) => {
        a.classList.toggle("border-accent", n === i);
        a.classList.toggle("text-fg", n === i);
      });
      mbar?.classList.toggle("translate-y-full", scrollY < 500);
    };
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // ủy quyền sự kiện cho nút "Sao chép" và tab code (HTML bài do server render)
    const onClick = async (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      const copy = t.closest<HTMLButtonElement>("[data-copy]");
      if (copy && art.contains(copy)) {
        try {
          await navigator.clipboard.writeText(copy.closest("figure")!.querySelector("pre")!.innerText);
          copy.textContent = "Đã chép ✓";
          setTimeout(() => (copy.textContent = "Sao chép"), 1500);
        } catch {
          toast("Không chép được code");
        }
        return;
      }
      const tab = t.closest<HTMLButtonElement>(".tab-btn");
      const group = tab?.closest("[data-tabs]");
      if (tab && group) {
        const bs = [...group.querySelectorAll(".tab-btn")];
        const ps = [...group.querySelectorAll<HTMLElement>("[data-panel]")];
        const i = bs.indexOf(tab);
        bs.forEach((b, j) => b.setAttribute("aria-selected", String(j === i)));
        ps.forEach((p, j) => (p.hidden = j !== i));
      }
    };
    document.addEventListener("click", onClick);
    return () => {
      removeEventListener("scroll", onScroll);
      document.removeEventListener("click", onClick);
    };
  }, [minutes]);

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: document.title, url: location.href });
      } catch {}
    } else {
      try {
        await navigator.clipboard.writeText(location.href);
        toast("Đã chép liên kết");
      } catch {
        toast("Không chép được, hãy copy từ thanh địa chỉ");
      }
    }
  };

  return (
    <>
      <div id="mbar" className="lg:hidden fixed inset-x-0 bottom-0 z-40 translate-y-full transition-transform duration-300 border-t border-line bg-bg/95 backdrop-blur px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto flex max-w-md gap-2">
          <button type="button" onClick={share} className="flex-1 min-h-11 rounded-full bg-accent text-onacc font-semibold hover:opacity-90 transition">
            Chia sẻ bài viết
          </button>
          <button type="button" onClick={() => scrollTo({ top: 0, behavior: "smooth" })} aria-label="Lên đầu trang" className="min-h-11 w-11 grid place-items-center rounded-full border border-line text-muted hover:text-fg">
            ↑
          </button>
        </div>
      </div>
    </>
  );
}
