import type { Metadata } from 'next';
import Link from 'next/link';
import { CategoryMenu } from '@/app/kho-repo/_components/CategoryMenu';
import { RepoToolbar } from '@/app/kho-repo/_components/RepoToolbar';
import { CopyLinkButton } from '@/components/post/CopyLinkButton';
import { getSkills } from '@/lib/api';
import { pageMetadata } from '@/lib/seo';
import { number, SkillCard } from './_components/SkillCard';
import { SkillCover } from './_components/SkillCover';

export const metadata: Metadata = pageMetadata({
  title: 'Agent Skills cho Claude Code, Codex, Cursor kèm prompt mẫu',
  description:
    'Tìm agent skill theo việc bạn cần làm: giải thích tiếng Việt, prompt mẫu, nội dung SKILL.md và lệnh cài.',
  path: '/skills',
});

type Params = { q?: string; category?: string; sort?: string; limit?: string };

const PAGE_SIZE = 48;
const SUGGESTIONS = ['thiết kế giao diện', 'review code', 'playwright', 'tạo skill', 'SEO'];

function href(params: Params) {
  const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v) as [string, string][]).toString();
  return qs ? `/skills?${qs}` : '/skills';
}

// cùng khung với trang Kho repo
export default async function SkillsPage({ searchParams }: { searchParams: Promise<Params> }) {
  const { q = '', category = '', sort = '', limit = '' } = await searchParams;
  const [list, top] = await Promise.all([getSkills({ q, category, sort, limit }), getSkills({ limit: '48' })]);
  const { items, total, all, categories } = list;
  const selected = categories.find((c) => c.key === category);
  const sorts = [
    ['', q ? 'Liên quan nhất' : 'Cài nhiều nhất'],
    ...(q ? [['installs', 'Cài nhiều nhất']] : []),
    ['growing', 'Đang tăng'],
  ];

  // nhiều skill chung một repo: tường ảnh chỉ lấy mỗi repo một lần
  const wall = [...new Map(top.items.map((skill) => [skill.source, skill])).values()].slice(0, 6);

  const menu = (
    <CategoryMenu
      categories={categories}
      all={all}
      current={category}
      query={{ q, sort }}
      path="/skills"
      label="Nhóm skill"
    />
  );

  return (
    <main id="main" className="pb-20">
      <header className="relative overflow-hidden bg-stage text-white">
        <div className="max-w-7xl mx-auto grid items-center gap-10 px-4 py-5 lg:py-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <div className="relative z-10 min-w-0">
            <h1 className="pr-14 font-display text-2xl md:text-4xl font-extrabold tracking-tight text-balance lg:pr-0">
              Agent Skills: dạy AI làm đúng việc
            </h1>
            <p className="mt-2 max-w-xl text-sm text-white/85">
              <strong className="text-sun tabular-nums">{number.format(all)}</strong> gói hướng dẫn cho Claude Code,
              Codex và Cursor, cài bằng một lệnh.
            </p>
            <ul
              aria-label="Gợi ý tìm kiếm"
              className="-mx-4 mt-2 flex gap-2 overflow-x-auto px-4 text-[13px] [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0"
            >
              {SUGGESTIONS.map((word) => (
                <li key={word} className="shrink-0">
                  <Link href={href({ q: word })} className="group inline-flex min-h-11 items-center sm:min-h-8">
                    <span className="rounded-full border border-white/25 px-3 py-1 text-white/90 group-hover:border-sun group-hover:text-sun">
                      {word}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="absolute top-0 right-0 flex items-center gap-3 text-[13px] text-white/85 lg:static lg:mt-3">
              <span className="sr-only lg:not-sr-only">Chia sẻ trang skill này</span>
              <CopyLinkButton />
            </div>
          </div>
          <div aria-hidden="true" className="relative hidden h-52 lg:block">
            <div className="absolute -inset-x-6 -top-16 grid -rotate-6 grid-cols-2 gap-4">
              {[0, 1].map((column) => (
                <div key={column} className={`space-y-4 ${column ? 'pt-16' : ''}`}>
                  {wall
                    .filter((_, i) => i % 2 === column)
                    .map((skill) => (
                      <SkillCover
                        key={`${skill.source}/${skill.name}`}
                        skill={skill}
                        className="rounded-xl shadow-2xl shadow-black/40"
                      />
                    ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto grid items-start gap-x-6 px-4 pt-2 lg:pt-6 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <aside className="hidden lg:block lg:sticky lg:top-16 lg:max-h-[calc(100vh-5rem)] lg:overflow-y-auto lg:pr-2">
          {menu}
        </aside>
        <section aria-label="Danh sách skill" className="min-w-0">
          <RepoToolbar q={q} category={category} sort={sort} path="/skills" label="Tìm skill" sorts={sorts} />
          <details key={category} className="mb-2 rounded-xl border border-line lg:hidden">
            <summary className="flex min-h-11 cursor-pointer items-center px-3 text-sm font-semibold">
              Nhóm: {selected?.label ?? 'Tất cả'}
            </summary>
            <div className="max-h-[60vh] overflow-y-auto border-t border-line p-2">{menu}</div>
          </details>
          <p className="mb-3 text-[13px] text-muted">
            {number.format(total)} skill{selected && ` trong ${selected.label}`}
            {q && ` khớp “${q}”`}
          </p>
          {items.length === 0 ? (
            <p className="rounded-2xl border border-line p-8 text-center text-muted">
              Không có skill nào khớp.{' '}
              <Link href="/skills" className="text-accent underline">
                Xem tất cả skill
              </Link>
            </p>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((skill) => (
                <SkillCard key={`${skill.source}/${skill.name}`} skill={skill} />
              ))}
            </ul>
          )}
          {items.length < total && (
            <p className="mt-8 text-center">
              <Link
                href={href({ q, category, sort, limit: String(items.length + PAGE_SIZE) })}
                scroll={false}
                className="inline-flex min-h-11 items-center rounded-full border border-field px-6 text-sm font-semibold hover:border-accent hover:text-accent"
              >
                Tải thêm (còn {number.format(total - items.length)})
              </Link>
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
