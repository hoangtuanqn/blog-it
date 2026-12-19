import Link from 'next/link';
import { Avatar } from '@/components/ui/Avatar';
import { SOCIAL } from '@/config/site';

export function AuthorBox() {
  const icon = { width: 18, height: 18, viewBox: '0 0 24 24', 'aria-hidden': true } as const;
  return (
    <section aria-labelledby="author-h" className="mt-12">
      <h2 id="author-h" className="font-display text-2xl md:text-3xl font-extrabold tracking-tight">
        Tác giả
      </h2>
      <div className="mt-6 flex flex-col sm:flex-row gap-6 sm:gap-8 items-start">
        <Avatar className="w-28 h-28 sm:w-36 sm:h-36 shrink-0" />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <p className="font-display text-2xl font-bold">Hoàng Tuấn</p>
            <span className="rounded-full bg-accent/10 px-3 py-1 text-sm font-semibold text-accent">Tác giả</span>
          </div>
          <p className="mt-2 font-semibold">Software Engineer &amp; Founder MST Software</p>
          <p className="mt-4 text-muted leading-relaxed">
            Nghiên cứu và phát triển các giải pháp công nghệ trong lĩnh vực MMO, giúp doanh nghiệp bán hàng trực tuyến
            tự động hóa quy trình vận hành và nâng cao hiệu quả kinh doanh.
          </p>
          <p className="mt-2 text-muted leading-relaxed">
            Sinh viên năm 2 Đại học FPT, tốt nghiệp loại xuất sắc FPT Aptech (2024–2026).
          </p>
          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-1 text-sm font-semibold text-accent">
            <Link href="/" className="inline-flex min-h-11 items-center gap-2 hover:underline">
              <svg
                {...icon}
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 5h13a2 2 0 0 1 2 2v12H6a2 2 0 0 1-2-2V5Z" />
                <path d="M19 9h1a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1h-1M8 9h7M8 13h7" />
              </svg>
              Tất cả bài viết
            </Link>
            {SOCIAL.github && (
              <a
                href={SOCIAL.github}
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 hover:underline"
              >
                <svg {...icon} fill="currentColor">
                  <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.9.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.5 9.5 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.69-4.57 4.94.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
                </svg>
                GitHub
              </a>
            )}
            <Link href="/about" className="inline-flex min-h-11 items-center gap-2 hover:underline">
              <svg
                {...icon}
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21a8 8 0 0 1 16 0" />
              </svg>
              Về mình
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
