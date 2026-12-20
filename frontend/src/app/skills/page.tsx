import type { Metadata } from 'next';
import Link from 'next/link';
import { getSkills } from '@/lib/api';
import { pageMetadata } from '@/lib/seo';
import { SkillCard } from './_components/SkillCard';

export const metadata: Metadata = pageMetadata({
  title: 'Agent Skills cho Claude Code, Codex, Cursor kèm prompt mẫu',
  description:
    'Tìm agent skill theo việc bạn cần làm: giải thích tiếng Việt, prompt mẫu, nội dung SKILL.md và lệnh cài.',
  path: '/skills',
});

type Params = { q?: string; category?: string; sort?: string; limit?: string };

const PAGE_SIZE = 48;

const SUGGESTIONS = ['thiết kế giao diện', 'review code', 'kiểm thử web', 'tạo skill'];
const SORTS = [
  ['', 'Cài nhiều'],
  ['growing', 'Đang tăng'],
];

function href(params: Params) {
  const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v) as [string, string][]).toString();
  return qs ? `/skills?${qs}` : '/skills';
}

const chip =
  'inline-flex min-h-11 shrink-0 items-center rounded-full border border-line px-4 text-sm font-semibold hover:border-accent aria-[current=true]:border-accent aria-[current=true]:text-accent';

export default async function SkillsPage({ searchParams }: { searchParams: Promise<Params> }) {
  const { q = '', category = '', sort = '', limit = '' } = await searchParams;
  const { items, total, all, categories } = await getSkills({ q, category, sort, limit });
  const groups = [{ key: '', label: 'Tất cả', count: all }, ...categories];

  return (
    <main id="main" className="mx-auto max-w-7xl px-4 pt-6 pb-20">
      <h1 className="font-display text-2xl font-extrabold tracking-tight text-balance md:text-4xl">
        Agent Skills: dạy AI làm đúng việc bạn cần
      </h1>
      <p className="mt-2 max-w-2xl text-muted">
        Skill là gói hướng dẫn cài vào Claude Code, Codex hay Cursor bằng một lệnh. Skill gắn nhãn “Tiếng Việt” đã được
        giải thích, dịch và kèm prompt mẫu.
      </p>

      <form role="search" action="/skills" className="mt-4 flex max-w-2xl gap-2">
        {category && <input type="hidden" name="category" value={category} />}
        <input
          type="search"
          name="q"
          defaultValue={q}
          aria-label="Tìm skill"
          placeholder="Bạn cần AI làm gì?"
          className="min-h-11 min-w-0 flex-1 rounded-xl border border-field bg-card px-4 text-base outline-none focus:border-accent focus:ring-2 focus:ring-accent/30 sm:text-sm"
        />
        <button type="submit" className={chip}>
          Tìm
        </button>
      </form>
      <ul aria-label="Gợi ý tìm kiếm" className="mt-2 flex gap-2 overflow-x-auto [scrollbar-width:none]">
        {SUGGESTIONS.map((word) => (
          <li key={word} className="shrink-0">
            <Link
              href={href({ q: word })}
              className="inline-flex min-h-11 items-center text-[13px] text-muted underline-offset-4 hover:text-accent hover:underline"
            >
              {word}
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-4 grid items-start gap-6 lg:grid-cols-[15rem_minmax(0,1fr)]">
        <nav
          aria-label="Nhóm skill"
          className="min-w-0 lg:sticky lg:top-16 lg:max-h-[calc(100vh-5rem)] lg:overflow-y-auto"
        >
          <ul className="flex gap-2 overflow-x-auto [scrollbar-width:none] lg:flex-col">
            {groups.map((group) => (
              <li key={group.key} className="shrink-0">
                <Link
                  href={href({ q, sort, category: group.key })}
                  aria-current={group.key === category}
                  className={`${chip} w-full justify-between gap-3 lg:rounded-xl`}
                >
                  {group.label}
                  <span className="text-xs text-muted tabular-nums">{group.count}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <section aria-label="Danh sách skill" className="min-w-0">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-[13px] text-muted">
              {total} skill{q && ` khớp “${q}”`}
            </p>
            <ul aria-label="Sắp xếp" className="flex gap-2">
              {SORTS.map(([value, label]) => (
                <li key={value}>
                  <Link href={href({ q, category, sort: value })} aria-current={sort === value} className={chip}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          {items.length ? (
            <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {items.map((skill) => (
                <SkillCard key={`${skill.source}/${skill.name}`} skill={skill} />
              ))}
            </ul>
          ) : (
            <p className="rounded-2xl border border-line p-8 text-center text-muted">
              Chưa có skill nào khớp.{' '}
              <Link href="/skills" className="text-accent underline">
                Xem tất cả skill
              </Link>
            </p>
          )}
          {items.length < total && (
            <p className="mt-6 text-center">
              <Link
                href={href({ q, category, sort, limit: String(items.length + PAGE_SIZE) })}
                scroll={false}
                className={chip}
              >
                Tải thêm
              </Link>
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
