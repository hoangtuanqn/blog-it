import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { jsonLdString, pageMetadata, siteJsonLd } from '@/lib/seo';
import { SocialLinks } from '@/components/ui/SocialLinks';
import { ContactForm } from './ContactForm';

const DESC =
  'Tuấn – Software Engineer, Founder MST Software. Sinh viên năm 2 Đại học FPT, tốt nghiệp loại xuất sắc FPT Aptech (2024–2026).';

export const metadata: Metadata = pageMetadata({ title: 'Về mình', description: DESC, path: '/about' });

const JOURNEY = [
  ['Sinh viên năm 3', 'Đại học FPT', 'Đang theo học, vừa học vừa làm sản phẩm thật.'],
  ['tốt nghiệp loại xuất sắc', 'FPT Aptech', 'Nền tảng lập trình bài bản trước khi đi làm.'],
  ['Founder', 'MST Software', 'Xây dựng sản phẩm phần mềm và chia sẻ lại những gì học được.'],
];
const TOPICS = ['Backend', 'Frontend', 'DevOps', 'Database', 'System Design', 'AI', 'Career'];
const avatar = 'w-full h-full object-cover';
const card = 'rounded-2xl border border-line bg-card p-6';
const pill = 'rounded-md border border-line px-3 py-1.5 text-sm transition hover:border-accent hover:text-accent';

export default function AboutPage() {
  return (
    <main id="main" className="max-w-6xl mx-auto px-4 pb-20">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(siteJsonLd()) }} />
      <section className="pt-14 pb-10 grid gap-10 md:grid-cols-[1fr_16rem] items-center">
        <div>
          <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-accent">Về mình</p>
          <h1 className="mt-3 font-display text-4xl md:text-5xl font-extrabold tracking-tight">Chào, mình là Tuấn</h1>
          <p className="mt-4 max-w-2xl text-lg text-muted">
            Mình là Software Engineer, đồng thời là Founder của MST Software. Blog này là nơi mình ghi lại những gì học
            được khi làm thật: backend, kiến trúc hệ thống, DevOps và chuyện làm nghề.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href="#contact"
              className="inline-flex min-h-11 items-center rounded-full bg-accent px-6 font-semibold text-onacc transition hover:opacity-90"
            >
              Liên hệ mình
            </a>
            <Link
              href="/"
              className="inline-flex min-h-11 items-center rounded-full border border-line px-6 font-semibold transition hover:border-accent hover:text-accent"
            >
              Đọc blog
            </Link>
          </div>
        </div>
        <div className="order-first md:order-none w-32 md:w-full aspect-square overflow-hidden rounded-3xl border border-line bg-card">
          <Image
            src="/avatar-light.webp"
            alt="Ảnh đại diện của Tuấn"
            width={800}
            height={800}
            priority
            className={`${avatar} dark:hidden`}
          />
          <Image
            src="/avatar-dark.webp"
            alt="Ảnh đại diện của Tuấn"
            width={800}
            height={800}
            priority
            className={`${avatar} hidden dark:block`}
          />
        </div>
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <section className={card}>
          <h2 className="font-display text-xl font-bold">Hành trình</h2>
          <ol className="mt-6">
            {JOURNEY.map(([role, place, text]) => (
              <li key={role} className="relative pl-8 pb-8 last:pb-0">
                <span className="absolute left-0 top-1.5 w-3 h-3 rounded-full bg-accent ring-4 ring-accent/20" />
                <span className="absolute left-[5px] top-5 bottom-0 w-px bg-line" />
                <p className="font-semibold">
                  {role} <span className="text-muted font-normal">· {place}</span>
                </p>
                <p className="mt-1 text-sm text-muted">{text}</p>
              </li>
            ))}
          </ol>
        </section>
        <section className={card}>
          <h2 className="font-display text-xl font-bold">Mình viết về gì</h2>
          <p className="mt-3 text-muted">
            Những bài ngắn, đi thẳng vào vấn đề, có ví dụ và code chạy được. Ưu tiên thứ mình đã tự làm và rút ra kinh
            nghiệm.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {TOPICS.map((t) => (
              <Link
                key={t}
                href={`/tag/${encodeURIComponent(t)}`}
                className={`inline-flex min-h-11 items-center ${pill}`}
              >
                {t}
              </Link>
            ))}
          </div>
          <h3 className="mt-8 font-semibold">Nguyên tắc khi viết</h3>
          <ul className="mt-3 space-y-2 text-muted list-disc pl-5 marker:text-accent">
            <li>Viết ngắn gọn, đi thẳng vào vấn đề.</li>
            <li>Có ví dụ cụ thể thay vì chỉ lý thuyết.</li>
            <li>Nói rõ khi nào không nên dùng.</li>
          </ul>
        </section>
      </div>

      <section id="contact" className="mt-6 scroll-mt-24 rounded-2xl border border-line bg-card p-6 md:p-10">
        <div className="grid gap-8 md:grid-cols-2">
          <div>
            <h2 className="font-display text-2xl font-bold">Liên hệ và hợp tác</h2>
            <p className="mt-3 text-muted">
              Bạn muốn trao đổi về bài viết, mời viết bài, hay hợp tác làm sản phẩm cùng MST Software? Để lại lời nhắn,
              mình sẽ phản hồi sớm.
            </p>
            <SocialLinks className="mt-5" />
          </div>
          <ContactForm />
        </div>
      </section>
    </main>
  );
}
