import type { Metadata } from 'next';
import Link from 'next/link';
import { LEVELS, searchQuestionsOnServer } from '@/lib/interview';
import { setLabel } from '@/lib/setLabel';
import { QuestionList } from '../_components/QuestionList';
import { Crumbs } from '../_components/ui';

export const metadata: Metadata = { title: 'Tìm câu hỏi phỏng vấn', robots: { index: false, follow: true } };

type Props = { searchParams: Promise<{ q?: string; level?: string; page?: string }> };

export default async function InterviewSearch({ searchParams }: Props) {
  const filters = await searchParams;
  const q = typeof filters.q === 'string' ? filters.q.trim() : '';
  const level = LEVELS.includes(filters.level ?? '') ? filters.level! : '';
  const page = Math.max(Math.floor(Number(filters.page)) || 1, 1);
  const data = await searchQuestionsOnServer(new URLSearchParams({ q, level, page: String(page) }).toString());
  const pages = Math.max(Math.ceil(data.total / data.perPage), 1);
  const href = (target: number) => `/phong-van/tim-kiem?${new URLSearchParams({ q, level, page: String(target) })}`;
  const pageLink = 'inline-flex min-h-11 items-center rounded-full border border-line px-4 hover:border-accent';

  return (
    <main id="main" className="mx-auto max-w-3xl px-4 pb-24">
      <Crumbs items={[{ name: 'Luyện phỏng vấn', href: '/phong-van' }, { name: 'Tìm kiếm' }]} />
      <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight">Tìm câu hỏi</h1>
      <form role="search" className="mt-5 flex flex-wrap gap-2">
        <input
          type="search"
          name="q"
          defaultValue={q}
          maxLength={100}
          aria-label="Từ khóa"
          placeholder="Từ khóa, ví dụ goroutine"
          className="min-h-12 w-full min-w-0 rounded-xl border border-field bg-card px-4 outline-none focus:border-accent sm:w-auto sm:flex-1"
        />
        <select
          name="level"
          defaultValue={level}
          aria-label="Cấp độ"
          className="min-h-12 flex-1 rounded-xl border border-field bg-card px-3 sm:flex-none"
        >
          <option value="">Mọi cấp độ</option>
          {LEVELS.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
        <button type="submit" className="min-h-12 rounded-xl bg-accent px-6 font-semibold text-onacc hover:opacity-90">
          Tìm
        </button>
      </form>
      <p className="mt-4 text-sm text-muted">
        {q.length < 2 ? 'Gõ ít nhất 2 ký tự rồi bấm Tìm.' : `${data.total} câu khớp “${q}”`}
      </p>
      {q.length >= 2 && data.items.length === 0 && (
        <p className="mt-4 rounded-xl border border-line bg-card p-6 text-muted">
          Không có câu nào ở trang này. Thử từ ngắn hơn hoặc{' '}
          <Link href="/phong-van" className="text-accent underline">
            chọn một đề
          </Link>
          .
        </p>
      )}
      <div className="mt-4">
        <QuestionList
          rows={data.items.map((item, i) => ({
            ...item,
            href: `/phong-van/${item.path}`,
            position: (page - 1) * data.perPage + i + 1,
            note: setLabel(item.topicName, item.setName),
          }))}
        />
      </div>
      {pages > 1 && (
        <nav aria-label="Phân trang" className="mt-6 flex items-center justify-between text-sm">
          {page > 1 ? (
            <Link href={href(page - 1)} className={pageLink}>
              Trang trước
            </Link>
          ) : (
            <span />
          )}
          <span className="text-muted">
            Trang {page} trên {pages}
          </span>
          {page < pages ? (
            <Link href={href(page + 1)} className={pageLink}>
              Trang sau
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </main>
  );
}
