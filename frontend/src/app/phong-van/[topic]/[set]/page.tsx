import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getSet, LEVELS } from '@/lib/interview';
import { pageMetadata } from '@/lib/seo';
import { QuestionList } from '../../_components/QuestionList';
import { RandomButton } from '../../_components/RandomButton';
import { SearchButton } from '../../_components/SearchButton';
import { Crumbs } from '../../_components/ui';

type Props = {
  params: Promise<{ topic: string; set: string }>;
  searchParams: Promise<{ level?: string; q?: string; page?: string }>;
};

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
    <main id="main" className="mx-auto max-w-6xl px-4 pb-24">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <Crumbs
          items={[{ name: 'Luyện phỏng vấn', href: '/phong-van' }, { name: data.topicName }, { name: data.name }]}
        />
        <SearchButton />
      </div>
      <header className="mt-4 rounded-3xl border border-line bg-gradient-to-br from-accent/15 to-transparent p-6 md:p-10">
        <h1 className="font-display text-3xl font-extrabold tracking-tight md:text-5xl">
          Câu hỏi phỏng vấn {data.name}
        </h1>
        <p className="mt-3 text-muted">
          {data.total} câu hỏi, {data.vip ? 'bạn đang mở toàn bộ' : `${data.free} câu đọc miễn phí`}
        </p>
        <RandomButton
          topic={topic}
          set={set}
          className="mt-6 min-h-12 rounded-full bg-accent px-6 font-semibold text-onacc transition hover:opacity-90"
        />
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <form action={base} role="search" className="flex gap-2">
            {level && <input type="hidden" name="level" value={level} />}
            <input
              type="search"
              name="q"
              defaultValue={q}
              maxLength={100}
              aria-label="Lọc trong đề này"
              placeholder="Lọc trong đề này"
              className="min-h-11 min-w-0 flex-1 rounded-xl border border-line bg-card px-3 outline-none focus:border-accent"
            />
            <button
              type="submit"
              className="min-h-11 rounded-xl border border-line px-3 font-semibold hover:border-accent"
            >
              Lọc
            </button>
          </form>
          <div>
            <h2 className="text-sm font-semibold">Cấp độ</h2>
            <div className="mt-2 flex flex-wrap gap-2 lg:flex-col">
              <Link href={href({})} className={chip(!level)} aria-current={!level || undefined}>
                Tất cả
              </Link>
              {LEVELS.map((name) => (
                <Link
                  key={name}
                  href={href({ level: name })}
                  className={chip(level === name)}
                  aria-current={level === name || undefined}
                >
                  {name}
                </Link>
              ))}
            </div>
          </div>
          {!data.vip && (
            <Link
              href="/phong-van/bang-gia"
              className="hidden rounded-2xl bg-accent p-5 text-onacc hover:opacity-90 lg:block"
            >
              <span className="block font-display font-bold">Mở {data.total - data.free} đáp án còn lại</span>
              <span className="mt-1 block text-sm opacity-90">Xem gói VIP</span>
            </Link>
          )}
        </aside>

        <div>
          {data.items.length === 0 ? (
            <p className="rounded-xl border border-line bg-card p-6 text-muted">
              Không có câu hỏi nào khớp.{' '}
              <Link href={base} className="text-accent underline">
                Xem cả đề
              </Link>
            </p>
          ) : (
            <QuestionList
              rows={data.items.map((item) => ({
                ...item,
                href: `${base}/${item.slug}`,
                note: item.free && !data.vip ? 'Miễn phí' : undefined,
              }))}
            />
          )}
          {pages > 1 && (
            <nav aria-label="Phân trang" className="mt-6 flex items-center justify-between text-sm">
              {page > 1 ? (
                <Link href={href({ level, page: page - 1 })} className={pageLink}>
                  Trang trước
                </Link>
              ) : (
                <span />
              )}
              <span className="text-muted">
                Trang {page} trên {pages}
              </span>
              {page < pages ? (
                <Link href={href({ level, page: page + 1 })} className={pageLink}>
                  Trang sau
                </Link>
              ) : (
                <span />
              )}
            </nav>
          )}
        </div>
      </div>
    </main>
  );
}
