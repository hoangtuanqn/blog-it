import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getSet } from '@/lib/interview';
import { pageMetadata } from '@/lib/seo';
import { Crumbs, LevelBadge, LockIcon } from '../../_components/ui';

type Props = {
  params: Promise<{ topic: string; set: string }>;
  searchParams: Promise<{ level?: string; q?: string; page?: string }>;
};

const LEVELS = ['Fresher', 'Junior', 'Mid', 'Senior'];

function queryString(filters: { level?: string; q?: string; page?: number }) {
  const query = new URLSearchParams();
  if (filters.level) query.set('level', filters.level);
  if (filters.q) query.set('q', filters.q);
  if (filters.page && filters.page > 1) query.set('page', String(filters.page));
  return query.toString();
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const [{ topic, set }, { page }] = await Promise.all([params, searchParams]);
  const data = await getSet(topic, set, '');
  if (!data) return {};
  const suffix = queryString({ page: Number(page) || 1 });
  return pageMetadata({
    title: `${data.total} câu hỏi phỏng vấn ${data.name} kèm đáp án`,
    description: `Luyện phỏng vấn ${data.name}: ${data.total} câu hỏi từ Fresher đến Senior kèm đáp án mẫu, ${data.free} câu xem miễn phí.`,
    path: `/phong-van/${topic}/${set}${suffix && `?${suffix}`}`,
  });
}

export default async function SetQuestions({ params, searchParams }: Props) {
  const [{ topic, set }, filters] = await Promise.all([params, searchParams]);
  const page = Math.max(Math.floor(Number(filters.page)) || 1, 1);
  const level = LEVELS.includes(filters.level ?? '') ? filters.level : undefined;
  const q = typeof filters.q === 'string' ? filters.q : undefined;
  const data = await getSet(topic, set, queryString({ level, q, page }));
  if (!data) notFound();

  const base = `/phong-van/${topic}/${set}`;
  const href = (next: { level?: string; page?: number }) => {
    const query = queryString({ q, ...next });
    return query ? `${base}?${query}` : base;
  };
  const pages = Math.max(Math.ceil(data.matched / data.perPage), 1);
  const chip = (on: boolean) =>
    `inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-medium transition ${on ? 'border-accent bg-accent/10 text-accent' : 'border-line text-muted hover:text-fg hover:border-accent'}`;
  const pageLink = 'inline-flex min-h-11 items-center rounded-full border border-line px-4 hover:border-accent';

  return (
    <main id="main" className="max-w-3xl mx-auto px-4 pb-24">
      <Crumbs
        items={[{ name: 'Luyện phỏng vấn', href: '/phong-van' }, { name: data.topicName }, { name: data.name }]}
      />
      <h1 className="mt-4 font-display text-3xl md:text-4xl font-extrabold tracking-tight">
        Câu hỏi phỏng vấn {data.name}
      </h1>
      <p className="mt-2 text-muted">
        {data.total} câu hỏi · {data.vip ? 'bạn đang mở toàn bộ' : `${data.free} câu miễn phí`}
      </p>
      <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Lọc theo cấp độ">
        <Link href={href({})} className={chip(!level)}>
          Tất cả
        </Link>
        {LEVELS.map((name) => (
          <Link key={name} href={href({ level: name })} className={chip(level === name)}>
            {name}
          </Link>
        ))}
      </div>
      <form action={base} className="mt-3 flex gap-2" role="search">
        {level && <input type="hidden" name="level" value={level} />}
        <input
          type="search"
          name="q"
          defaultValue={q}
          maxLength={100}
          aria-label="Tìm trong đề"
          placeholder="Tìm câu hỏi trong đề..."
          className="min-h-11 flex-1 rounded-full border border-line bg-card px-4 outline-none focus:border-accent"
        />
        <button
          type="submit"
          className="min-h-11 rounded-full bg-accent px-5 font-semibold text-onacc hover:opacity-90"
        >
          Tìm
        </button>
      </form>

      {data.items.length === 0 ? (
        <p className="mt-8 rounded-xl border border-line bg-card p-6 text-muted">
          Không có câu hỏi nào khớp.{' '}
          <Link href={base} className="text-accent underline">
            Xem cả đề
          </Link>
        </p>
      ) : (
        <ol className="mt-6 divide-y divide-line rounded-2xl border border-line">
          {data.items.map((item) => (
            <li key={item.slug}>
              <Link
                href={`${base}/${item.slug}`}
                prefetch={false}
                className="flex items-start gap-3 px-4 py-4 transition hover:bg-card"
              >
                <span className="w-8 shrink-0 pt-0.5 font-mono text-sm text-muted">{item.position}</span>
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{item.title}</span>
                  <span className="mt-1.5 flex items-center gap-2">
                    <LevelBadge level={item.level} />
                    {item.free && !data.vip && <span className="text-xs font-semibold text-accent">Miễn phí</span>}
                  </span>
                </span>
                {item.locked && (
                  <span className="pt-1 text-muted" title="Đáp án dành cho VIP">
                    <LockIcon />
                    <span className="sr-only">Đáp án dành cho VIP</span>
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ol>
      )}

      {pages > 1 && (
        <nav aria-label="Phân trang" className="mt-6 flex items-center justify-between text-sm">
          {page > 1 ? (
            <Link href={href({ level, page: page - 1 })} className={pageLink}>
              ← Trước
            </Link>
          ) : (
            <span />
          )}
          <span className="text-muted">
            Trang {page}/{pages}
          </span>
          {page < pages ? (
            <Link href={href({ level, page: page + 1 })} className={pageLink}>
              Sau →
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </main>
  );
}
