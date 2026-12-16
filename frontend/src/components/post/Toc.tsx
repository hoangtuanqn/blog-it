type Item = { id: string; text: string };

/** Mục lục: bản mobile (details) và bản sticky bên phải (desktop). Việc tô mục đang đọc do ArticleEnhancer làm. */
export function TocMobile({ toc }: { toc: Item[] }) {
  return (
    <details className="lg:hidden mt-6 rounded-xl border border-line bg-card p-4">
      <summary className="flex min-h-11 cursor-pointer items-center font-semibold">Mục lục</summary>
      <ol className="mt-1 text-sm text-muted">
        {toc.map((t) => (
          <li key={t.id}>
            <a href={`#${t.id}`} className="flex min-h-11 items-center hover:text-accent">
              {t.text}
            </a>
          </li>
        ))}
      </ol>
    </details>
  );
}

export function TocSidebar({ toc, minutes }: { toc: Item[]; minutes: number }) {
  return (
    <aside aria-label="Mục lục và tiến độ đọc" className="hidden lg:block">
      <div className="sticky top-24 space-y-8">
        <nav aria-label="Mục lục">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-muted">Trong bài này</p>
          <ol id="toc" className="mt-3 overflow-y-auto border-l border-line text-[13px] leading-snug text-muted">
            {toc.map((t) => (
              <li key={t.id}>
                <a href={`#${t.id}`} className="toc-link block -ml-px border-l-2 border-transparent py-1.5 pl-4 transition hover:text-fg">
                  {t.text}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div>
          <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-muted">Đang đọc</p>
          <div className="mt-3 h-1.5 w-full rounded-full bg-line">
            <div id="bar2" className="h-full w-0 rounded-full bg-accent" />
          </div>
          <p className="mt-2 text-xs text-muted">
            <span id="pct">0</span>% · còn khoảng <span id="left">{minutes}</span> phút
          </p>
        </div>
      </div>
    </aside>
  );
}
