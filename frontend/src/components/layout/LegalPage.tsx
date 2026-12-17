type Props = { title: string; updated: string; eyebrow?: string; children: React.ReactNode };

export function LegalPage({ title, updated, eyebrow, children }: Props) {
  return (
    <main id="main" className="max-w-3xl mx-auto px-4 pb-20">
      <section className="pt-14 pb-8">
        {eyebrow && <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-accent">{eyebrow}</p>}
        <h1 className="mt-3 font-display text-3xl md:text-5xl font-extrabold tracking-tight text-balance">{title}</h1>
        <p className="mt-3 text-sm text-muted">Cập nhật lần cuối: {updated}</p>
      </section>
      <div className="article">{children}</div>
    </main>
  );
}
