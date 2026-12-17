import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getSet, getTopics, LEVELS } from '@/lib/interview';
import { pageMetadata } from '@/lib/seo';
import { QuestionList } from '../../_components/QuestionList';
import { RandomButton } from '../../_components/RandomButton';
import { SearchButton } from '../../_components/SearchButton';
import { Crumbs, LevelBar, SearchIcon } from '../../_components/ui';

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
  const [data, topics] = await Promise.all([getSet(topic, set, queryString({ level, q, page })), getTopics()]);
  if (!data) notFound();
  const levels = topics.find((entry) => entry.slug === topic)?.sets.find((entry) => entry.slug === set)?.levels ?? {};

  const base = `/phong-van/${topic}/${set}`;
  const href = (next: { level?: string; page?: number }) => {
    const query = queryString({ q, ...next });
    return query ? `${base}?${query}` : base;
  };
  const pages = Math.max(Math.ceil(data.matched / data.perPage), 1);
  const tab = (on: boolean) =>
    `flex min-h-12 shrink-0 items-center gap-2 border-b-[3px] px-4 text-sm font-semibold transition ${on ? 'border-accent text-fg' : 'border-transparent text-muted hover:text-fg'}`;
  const pageLink =
    'inline-flex min-h-11 items-center rounded-xl border border-line px-5 font-semibold hover:border-accent';

  return (
    <main id="main" className="pb-24">
      <header className="stage relative overflow-hidden">
        {/* tên đề phóng to làm hình nền, chỉ để trang trí */}
        <span
          className="pointer-events-none absolute -bottom-16 right-0 font-display text-[16rem] font-extrabold leading-none text-white/5 select-none"
          aria-hidden="true"
        >
          {data.name}
        </span>
        <div className="relative mx-auto grid max-w-6xl gap-8 px-4 pb-12 lg:grid-cols-[1fr_22rem] lg:items-end">
          <div className="min-w-0">
            <div className="text-white/70 [&_a:hover]:text-sun [&_nav]:text-white/70">
              <Crumbs
                items={[{ name: 'Luyện phỏng vấn', href: '/phong-van' }, { name: data.topicName }, { name: data.name }]}
              />
            </div>
            <h1 className="mt-6 font-display text-4xl font-extrabold tracking-tight md:text-5xl">
              Câu hỏi phỏng vấn <span className="scribble text-sun">{data.name}</span>
            </h1>
            <p className="mt-4 text-lg text-white/75">
              {data.total} câu hỏi, {data.vip ? 'bạn đang mở toàn bộ' : `${data.free} câu đọc trọn miễn phí`}
            </p>
            <RandomButton
              topic={topic}
              set={set}
              className="mt-7 min-h-12 rounded-xl bg-sun px-6 font-bold text-onsun transition hover:brightness-105"
            />
          </div>
          <div className="rounded-2xl bg-bg p-5 text-fg shadow-2xl shadow-black/30">
            <p className="mb-3 text-sm font-semibold">Phân bố cấp độ</p>
            <LevelBar levels={levels} />
          </div>
        </div>
      </header>

      <div className="sticky top-16 z-20 border-b border-line bg-bg/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 px-4">
          <nav aria-label="Lọc theo cấp độ" className="flex max-w-full overflow-x-auto">
            <Link href={href({})} className={tab(!level)} aria-current={!level || undefined}>
              Tất cả
            </Link>
            {LEVELS.map((name) => (
              <Link
                key={name}
                href={href({ level: name })}
                className={tab(level === name)}
                aria-current={level === name || undefined}
              >
                {name}
                <span className="rounded-md bg-card px-1.5 text-xs text-muted">{levels[name] ?? 0}</span>
              </Link>
            ))}
          </nav>
          <form action={base} role="search" className="flex w-full items-center gap-2 py-2 sm:w-72">
            {level && <input type="hidden" name="level" value={level} />}
            <label className="flex min-h-11 flex-1 items-center gap-2 rounded-xl border border-line bg-card px-3 text-muted focus-within:border-accent">
              <SearchIcon />
              <input
                type="search"
                name="q"
                defaultValue={q}
                maxLength={100}
                aria-label="Lọc trong đề này"
                placeholder="Lọc trong đề, nhấn Enter"
                className="min-w-0 flex-1 bg-transparent text-fg outline-none focus-visible:outline-none"
              />
            </label>
          </form>
        </div>
      </div>

      <div className="mx-auto mt-8 grid max-w-6xl gap-8 px-4 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="min-w-0">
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
        <aside className="space-y-4 lg:sticky lg:top-36 lg:self-start">
          <SearchButton />
          {!data.vip && (
            <Link href="/phong-van/bang-gia" className="stage block rounded-2xl p-6 transition hover:brightness-110">
              <span className="block font-display text-xl font-extrabold">
                Còn <span className="text-sun">{data.total - data.free}</span> đáp án đang khóa
              </span>
              <span className="mt-4 flex min-h-11 items-center justify-center rounded-xl bg-sun font-bold text-onsun">
                Xem gói VIP
              </span>
            </Link>
          )}
        </aside>
      </div>
    </main>
  );
}
