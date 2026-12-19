type Item = { id: string; text: string };

export function TocMobile({ toc }: { toc: Item[] }) {
  return (
    <details className="group lg:hidden mt-6 overflow-hidden rounded-xl border border-line bg-card">
      <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 px-4 font-semibold [&::-webkit-details-marker]:hidden">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="size-5 text-accent"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
        </svg>
        Mục lục
        <span className="ml-auto text-xs font-normal text-muted">{toc.length} mục</span>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="size-5 text-muted transition-transform group-open:rotate-180"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </summary>
      <ol className="border-t border-line px-4 text-sm text-muted">
        {toc.map((t) => (
          <li key={t.id} className="border-b border-line last:border-b-0">
            <a href={`#${t.id}`} className="flex min-h-11 items-center py-2 hover:text-accent">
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
          <ol id="toc" className="mt-3 overflow-y-auto border-l border-line text-[0.8125rem] leading-snug text-muted">
            {toc.map((t) => (
              <li key={t.id}>
                <a
                  href={`#${t.id}`}
                  className="toc-link block -ml-px border-l-2 border-transparent py-1.5 pl-4 transition hover:text-fg"
                >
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
