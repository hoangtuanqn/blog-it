import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPlans, getQuestion } from '@/lib/interview';
import { renderMarkdown } from '@/lib/markdown';
import { absUrl, breadcrumb, jsonLdString, pageMetadata } from '@/lib/seo';
import { Paywall } from '../../../_components/Paywall';
import { QuestionEffects } from '../../../_components/QuestionEffects';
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
    <main id="main" className="max-w-3xl mx-auto px-4 pb-24">
      {jsonLd.map((data, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(data) }} />
      ))}
      <QuestionEffects key={question.id} meteredId={question.metered ? question.id : null} />
      <Crumbs
        items={[
          { name: 'Luyện phỏng vấn', href: '/phong-van' },
          { name: question.setName, href: base },
          { name: `Câu ${question.position}` },
        ]}
      />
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
    </main>
  );
}
