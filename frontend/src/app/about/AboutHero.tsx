import { AUTHOR } from '@/config/site';
import Image from 'next/image';
import Link from 'next/link';

const AVATAR_CLASS = 'w-full h-full object-cover';

export function AboutHero() {
  return (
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
          alt={`Ảnh đại diện của ${AUTHOR.name}`}
          width={800}
          height={800}
          priority
          className={`${AVATAR_CLASS} dark:hidden`}
        />
        <Image
          src="/avatar-dark.webp"
          alt={`Ảnh đại diện của ${AUTHOR.name}`}
          width={800}
          height={800}
          priority
          className={`${AVATAR_CLASS} hidden dark:block`}
        />
      </div>
    </section>
  );
}
