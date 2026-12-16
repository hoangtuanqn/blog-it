"use client";

import { useEffect, useRef, useState } from "react";
import { getReading, setProgress } from "@/lib/reading";

/** Thanh tiến độ đọc trên cùng + nhớ vị trí đọc dở. Vào bằng ?r=1 (từ "Tiếp tục đọc") thì cuộn lại đúng chỗ. */
export function ReadingProgress({ slug, title, url }: { slug: string; title: string; url: string }) {
  const [pct, setPct] = useState(0);
  const last = useRef(0);

  useEffect(() => {
    const el = () => document.querySelector<HTMLElement>(".article");
    const measure = () => {
      const a = el();
      if (!a) return 0;
      const r = a.getBoundingClientRect();
      return Math.min(1, Math.max(0, (window.innerHeight * 0.3 - r.top) / r.height));
    };

    if (new URLSearchParams(location.search).get("r")) {
      const saved = getReading().find((x) => x.slug === slug);
      const a = el();
      if (saved && a) window.scrollTo({ top: a.getBoundingClientRect().top + window.scrollY + saved.pct * a.offsetHeight - window.innerHeight * 0.3 });
    }

    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const p = measure();
        setPct(p);
        if (Date.now() - last.current > 500) { last.current = Date.now(); setProgress({ slug, title, url, pct: p }); }
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); };
  }, [slug, title, url]);

  return <div aria-hidden="true" className="fixed left-0 top-0 z-40 h-0.5 bg-accent transition-[width] duration-100" style={{ width: `${pct * 100}%` }} />;
}
