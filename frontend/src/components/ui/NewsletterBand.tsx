import { NewsletterForm } from "./NewsletterForm";

const BULLETS = ["Bài viết mới và ghi chép ngắn về backend, DevOps, AI", "Tài liệu, công cụ hay mình gặp trong tuần", "Không spam, hủy đăng ký bất cứ lúc nào"];

/** Băng đăng ký bản tin cuối trang (id="newsletter" để header/menu link tới). */
export function NewsletterBand() {
  return (
    <section id="newsletter" aria-labelledby="nl-title" className="mb-20 relative overflow-hidden rounded-3xl border border-line bg-card px-6 py-10 md:px-12 md:py-14">
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-accent/20 blur-3xl" />
      <div className="relative grid gap-8 md:grid-cols-[1.1fr_1fr] md:items-center">
        <div>
          <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-accent">Newsletter</p>
          <h2 id="nl-title" className="mt-3 font-display text-3xl md:text-4xl font-bold leading-tight tracking-tight">
            Một email mỗi tuần, đọc 5 phút là xong
          </h2>
          <ul className="mt-5 space-y-2 text-muted">
            {BULLETS.map((b) => (
              <li key={b} className="flex gap-2">
                <span className="text-accent">✓</span>
                {b}
              </li>
            ))}
          </ul>
        </div>
        <div className="md:justify-self-end w-full max-w-md">
          <NewsletterForm id="nl" note="Đã có 5.000+ dev đọc mỗi tuần. Mình chỉ dùng email để gửi bài." />
        </div>
      </div>
    </section>
  );
}
