import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPlans, getQuestion } from '@/lib/interview';
import { renderMarkdown } from '@/lib/markdown';
import { absUrl, breadcrumb, jsonLdString, pageMetadata } from '@/lib/seo';
import { Paywall } from '../../../_components/Paywall';
import { PracticedToggle } from '../../../_components/Practiced';
import { QuestionEffects } from '../../../_components/QuestionEffects';
import { RandomButton } from '../../../_components/RandomButton';
import { SearchButton } from '../../../_components/SearchButton';
import { Crumbs, LevelBadge, LockIcon } from '../../../_components/ui';

type Props = { params: Promise<{ topic: string; set: string; slug: string }> };

const html = (source: string) => ({ __html: renderMarkdown(source).sections.join('\n') });

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { topic, set, slug } = await params;
  const question = await getQuestion(topic, set, slug);
  if (!question) return {};
  const plain = question.answer
    .replace(/```[\s\S]*?```/g, '')
    .replace(/[*`#>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return pageMetadata({
    title: `${question.title} (${question.setName})`,
    description: plain.slice(0, 155),
    path: `/phong-van/${topic}/${set}/${slug}`,
  });
}

export default async function QuestionPage({ params }: Props) {
  const { topic, set, slug } = await params;
  const question = await getQuestion(topic, set, slug);
  if (!question) notFound();

  const base = `/phong-van/${topic}/${set}`;
  const plans = question.locked ? await getPlans() : [];
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'LearningResource',
      name: question.title,
      url: absUrl(`${base}/${slug}`),
      inLanguage: 'vi',
      educationalLevel: question.level,
      isAccessibleForFree: !question.premium,
      ...(question.premium && {
        hasPart: { '@type': 'WebPageElement', isAccessibleForFree: false, cssSelector: '.paywall' },
      }),
    },
    breadcrumb([
      { name: 'Luyện phỏng vấn', url: absUrl('/phong-van') },
      { name: question.setName, url: absUrl(base) },
      { name: question.title, url: absUrl(`${base}/${slug}`) },
    ]),
  ];
  // mỗi phần phụ một màu dấu đầu dòng để đọc lướt là phân biệt được
  const extras = [
    { heading: 'Ý chính cần nói được', body: question.keyPoints, tone: 'border-emerald-500 bg-emerald-500/5' },
    { heading: 'Họ có thể hỏi tiếp', body: question.followups, tone: 'border-sky-500 bg-sky-500/5' },
    { heading: 'Tránh những lỗi này', body: question.mistakes, tone: 'border-rose-500 bg-rose-500/5' },
  ].filter((extra) => extra.body);
  const neighbour = 'block rounded-2xl border border-line p-5 transition hover:border-accent hover:bg-accent/5';

  return (
    <main id="main" className="mx-auto max-w-6xl px-4 pb-24">
      {jsonLd.map((data, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(data) }} />
      ))}
      <QuestionEffects key={question.id} meteredId={question.metered ? question.id : null} />
      <div className="flex flex-wrap items-end justify-between gap-3">
        <Crumbs
          items={[
            { name: 'Luyện phỏng vấn', href: '/phong-van' },
            { name: question.setName, href: base },
            { name: `Câu ${question.position}` },
          ]}
        />
        <SearchButton />
      </div>

      <div className="mt-6 grid gap-10 lg:grid-cols-[17rem_minmax(0,1fr)]">
        <aside className="order-last lg:order-none">
          <div className="lg:sticky lg:top-24">
            <p className="flex justify-between text-sm font-semibold">
              <span>Đề {question.setName}</span>
              <span className="text-muted">
                {question.position}/{question.total}
              </span>
            </p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-card" aria-hidden="true">
              <div className="h-full bg-accent" style={{ width: `${(question.position / question.total) * 100}%` }} />
            </div>
            <ol className="mt-4 space-y-0.5">
              {question.nearby.map((item) => {
                const here = item.position === question.position;
                return (
                  <li key={item.slug}>
                    <Link
                      href={`${base}/${item.slug}`}
                      prefetch={false}
                      aria-current={here ? 'page' : undefined}
                      className={`flex gap-3 rounded-xl px-3 py-2.5 text-sm transition ${here ? 'bg-accent/10 font-semibold text-accent' : 'text-muted hover:bg-card hover:text-fg'}`}
                    >
                      <span className="w-6 shrink-0 tabular-nums">{item.position}</span>
                      <span className="line-clamp-2 flex-1">{item.title}</span>
                      {item.locked && (
                        <span className="pt-0.5 opacity-60">
                          <LockIcon className="h-3.5 w-3.5" />
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ol>
            <Link href={base} className="mt-2 block px-3 py-2 text-sm font-semibold text-accent hover:underline">
              Xem cả {question.total} câu
            </Link>
          </div>
        </aside>

        <article className="min-w-0 max-w-3xl">
          <header className="stage relative overflow-hidden rounded-3xl p-6 shadow-xl shadow-black/15 md:p-9">
            <span
              className="pointer-events-none absolute -bottom-8 right-4 font-display text-[9rem] font-extrabold leading-none text-white/[0.06] select-none"
              aria-hidden="true"
            >
              {question.position}
            </span>
            <div className="relative flex flex-wrap items-center gap-3 text-sm text-white/70">
              <span className="rounded-full bg-bg">
                <LevelBadge level={question.level} />
              </span>
              <span>{question.kind}</span>
              {!question.premium && <span className="font-semibold text-sun">Miễn phí</span>}
            </div>
            <h1 className="relative mt-4 font-display text-2xl font-extrabold leading-snug tracking-tight text-pretty md:text-4xl md:leading-tight">
              {question.title}
            </h1>
          </header>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <PracticedToggle id={question.id} />
            <RandomButton
              topic={topic}
              set={set}
              className="min-h-11 rounded-xl border border-line px-4 font-semibold transition hover:border-accent"
            />
          </div>

          {question.metered && (
            <p className="mt-6 rounded-xl border border-sun bg-sun/15 px-4 py-3 text-sm">
              Đây là câu VIP, bạn đang được xem thử.{' '}
              {question.remaining > 0 ? `Còn ${question.remaining} lượt hôm nay.` : 'Đây là lượt cuối hôm nay.'}{' '}
              <Link href="/phong-van/bang-gia" className="font-semibold text-accent underline">
                Mở khóa tất cả
              </Link>
            </p>
          )}

          {question.locked ? (
            <section className="mt-10">
              <h2 className="font-display text-2xl font-bold">Đáp án mẫu</h2>
              <div className="article mt-4" dangerouslySetInnerHTML={html(question.answer)} />
              <Paywall plans={plans} />
            </section>
          ) : (
            <div className={question.premium ? 'paywall' : undefined}>
              <details open className="group mt-10">
                <summary className="flex min-h-12 flex-wrap items-center justify-between gap-2">
                  <span className="font-display text-2xl font-bold">Đáp án mẫu</span>
                  <span className="rounded-full border border-line px-4 py-1.5 text-sm font-semibold text-accent">
                    <span className="hidden group-open:inline">Ẩn để tự trả lời trước</span>
                    <span className="group-open:hidden">Xem đáp án</span>
                  </span>
                </summary>
                <div className="reveal article mt-4" dangerouslySetInnerHTML={html(question.answer)} />
                {extras.map((extra) => (
                  <section key={extra.heading} className={`mt-6 rounded-r-2xl border-l-4 p-5 md:p-6 ${extra.tone}`}>
                    <h2 className="font-display text-lg font-bold">{extra.heading}</h2>
                    <div className="article mt-3" dangerouslySetInnerHTML={html(extra.body!)} />
                  </section>
                ))}
              </details>
            </div>
          )}

          <nav aria-label="Câu hỏi khác" className="mt-12 grid gap-3 sm:grid-cols-2">
            {question.prev ? (
              <Link href={`${base}/${question.prev.slug}`} prefetch={false} className={neighbour}>
                <span className="block text-xs font-semibold text-muted">Câu trước</span>
                <span className="mt-1.5 block text-sm font-medium">{question.prev.title}</span>
              </Link>
            ) : (
              <span />
            )}
            {question.next && (
              <Link href={`${base}/${question.next.slug}`} prefetch={false} className={`${neighbour} sm:text-right`}>
                <span className="block text-xs font-semibold text-muted">Câu sau</span>
                <span className="mt-1.5 block text-sm font-medium">{question.next.title}</span>
              </Link>
            )}
          </nav>
        </article>
      </div>
    </main>
  );
}
