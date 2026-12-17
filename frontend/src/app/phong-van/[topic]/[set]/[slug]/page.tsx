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
import { Crumbs, LevelBadge } from '../../../_components/ui';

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
  const extras = [
    ['Ý chính', question.keyPoints],
    ['Câu hỏi nối tiếp thường gặp', question.followups],
    ['Lỗi thường gặp', question.mistakes],
  ].filter((extra): extra is [string, string] => Boolean(extra[1]));
  const neighbour = 'block rounded-xl border border-line p-4 transition hover:border-accent';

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
      <div className="mt-4 grid gap-10 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <article className="min-w-0">
          <div className="mt-4 flex items-center gap-3 text-sm text-muted">
            <LevelBadge level={question.level} />
            <span>{question.kind}</span>
          </div>
          <h1 className="mt-3 font-display text-3xl md:text-4xl font-extrabold tracking-tight text-pretty">
            {question.title}
          </h1>

          {question.metered && (
            <p className="mt-5 rounded-xl border border-accent/40 bg-accent/10 px-4 py-3 text-sm">
              Đây là câu VIP, bạn đang được xem thử.{' '}
              {question.remaining > 0 ? `Còn ${question.remaining} lượt hôm nay.` : 'Đây là lượt cuối hôm nay.'}{' '}
              <Link href="/phong-van/bang-gia" className="font-semibold text-accent underline">
                Mở khóa tất cả
              </Link>
            </p>
          )}

          {question.locked ? (
            <section className="mt-8">
              <h2 className="font-display text-xl font-bold">Đáp án mẫu</h2>
              <div className="article mt-3" dangerouslySetInnerHTML={html(question.answer)} />
              <Paywall plans={plans} />
            </section>
          ) : (
            <div className={question.premium ? 'paywall' : undefined}>
              <details open className="mt-8 group">
                <summary className="flex min-h-11 flex-wrap items-center justify-between gap-2 border-b border-line">
                  <span className="font-display text-xl font-bold">Đáp án mẫu</span>
                  <span className="text-sm text-accent">
                    <span className="hidden group-open:inline">Ẩn để tự trả lời trước</span>
                    <span className="group-open:hidden">Xem đáp án</span>
                  </span>
                </summary>
                <div className="article mt-5" dangerouslySetInnerHTML={html(question.answer)} />
                {extras.map(([heading, body]) => (
                  <section key={heading} className="mt-6 rounded-2xl border border-line bg-card p-5">
                    <h2 className="font-display text-lg font-bold">{heading}</h2>
                    <div className="article mt-3" dangerouslySetInnerHTML={html(body)} />
                  </section>
                ))}
              </details>
            </div>
          )}

          <nav aria-label="Câu hỏi khác" className="mt-10 grid gap-3 sm:grid-cols-2">
            {question.prev ? (
              <Link href={`${base}/${question.prev.slug}`} prefetch={false} className={neighbour}>
                <span className="block text-xs text-muted">← Câu trước</span>
                <span className="mt-1 block text-sm font-medium">{question.prev.title}</span>
              </Link>
            ) : (
              <span />
            )}
            {question.next && (
              <Link href={`${base}/${question.next.slug}`} prefetch={false} className={`${neighbour} sm:text-right`}>
                <span className="block text-xs text-muted">Câu sau →</span>
                <span className="mt-1 block text-sm font-medium">{question.next.title}</span>
              </Link>
            )}
          </nav>
        </article>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-line p-5">
            <p className="text-sm text-muted">
              Câu {question.position} trên {question.total} trong đề {question.setName}
            </p>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-card" aria-hidden="true">
              <div className="h-full bg-accent" style={{ width: `${(question.position / question.total) * 100}%` }} />
            </div>
            <div className="mt-4 space-y-2">
              <PracticedToggle id={question.id} />
              <RandomButton
                topic={topic}
                set={set}
                className="min-h-11 w-full rounded-xl border border-line px-4 font-semibold transition hover:border-accent"
              />
            </div>
          </div>
          {question.premium && (
            <Link href="/phong-van/bang-gia" className="block rounded-2xl bg-accent p-5 text-onacc hover:opacity-90">
              <span className="block font-display font-bold">Đọc mọi đáp án, không giới hạn</span>
              <span className="mt-1 block text-sm opacity-90">Xem gói VIP</span>
            </Link>
          )}
        </aside>
      </div>
    </main>
  );
}
