import type { Metadata } from 'next';
import Link from 'next/link';
import { CategoryMenu } from '@/app/kho-repo/_components/CategoryMenu';
import { RepoToolbar } from '@/app/kho-repo/_components/RepoToolbar';
import { CopyLinkButton } from '@/components/post/CopyLinkButton';
import { getLibrary } from '@/lib/api';
import { pageMetadata } from '@/lib/seo';
import { number } from './_components/ItemCard';
import { ItemCover } from './_components/ItemCover';
import { LibraryGrid } from './_components/LibraryGrid';

export const metadata: Metadata = pageMetadata({
  title: 'Skill, agent, command và MCP cho Claude Code',
  description: 'Thư viện skill, agent, command, MCP, hook cho Claude Code: tìm theo danh mục, chép lệnh cài.',
  path: '/skills',
});

type Params = { type?: string; q?: string; category?: string; sort?: string };

const SUGGESTIONS = ['code review', 'frontend', 'security', 'database', 'testing'];

function href(params: Params) {
  const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v) as [string, string][]).toString();
  return qs ? `/skills?${qs}` : '/skills';
}

export default async function SkillsPage({ searchParams }: { searchParams: Promise<Params> }) {
  const { type = '', q = '', category = '', sort = '' } = await searchParams;
  const [data, top] = await Promise.all([getLibrary({ type, q, category, sort }), getLibrary({})]);
  const current = data.types.find((item) => item.key === data.type);
  const selected = data.categories.find((item) => item.key === category);
  const sorts = [
    ['', q ? 'Liên quan nhất' : 'Phổ biến'],
    ...(q ? [['popular', 'Phổ biến']] : []),
    ['trending', 'Đang thịnh hành'],
    ['name', 'Tên A–Z'],
  ];
  const total = data.types.reduce((sum, item) => sum + item.count, 0);

  const menu = (
    <div className="space-y-4">
      <div>
        <h3 className="px-3 pb-1 font-display text-[13px] font-bold">Thư viện</h3>
        <CategoryMenu categories={data.types} current={data.type} path="/skills" param="type" label="Loại" />
      </div>
      {data.categories.length > 0 && (
        <div>
          <h3 className="px-3 pb-1 font-display text-[13px] font-bold">Danh mục</h3>
          <CategoryMenu
            categories={data.categories}
            all={data.all}
            current={category}
            query={{ type, q, sort }}
            path="/skills"
            label="Danh mục"
          />
        </div>
      )}
    </div>
  );

  return (
    <main id="main" className="pb-20">
      <header className="relative overflow-hidden bg-stage text-white">
        <div className="max-w-7xl mx-auto grid items-center gap-10 px-4 py-5 lg:py-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <div className="relative z-10 min-w-0">
            <h1 className="font-display text-2xl md:text-4xl font-extrabold tracking-tight text-balance">
              Skill, agent và công cụ cho Claude Code
            </h1>
            <p className="mt-2 max-w-xl text-sm text-white/85">
              <strong className="text-sun tabular-nums">{number.format(total)}</strong> mục mã nguồn mở, cài bằng một
              lệnh.
            </p>
            <ul
              aria-label="Gợi ý tìm kiếm"
              className="-mx-4 mt-2 flex gap-2 overflow-x-auto px-4 text-[13px] [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0"
            >
              {SUGGESTIONS.map((word) => (
                <li key={word} className="shrink-0">
                  <Link href={href({ type, q: word })} className="group inline-flex min-h-11 items-center sm:min-h-8">
                    <span className="rounded-full border border-white/25 px-3 py-1 text-white/90 group-hover:border-sun group-hover:text-sun">
                      {word}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex items-center gap-3 text-[13px] text-white/85">
              <span>Chia sẻ thư viện này</span>
              <CopyLinkButton />
            </div>
          </div>
          <div aria-hidden="true" className="relative hidden h-52 lg:block">
            <div className="absolute -inset-x-6 -top-16 grid -rotate-6 grid-cols-2 gap-4">
              {[0, 1].map((column) => (
                <div key={column} className={`space-y-4 ${column ? 'pt-16' : ''}`}>
                  {top.items
                    .slice(0, 6)
                    .filter((_, i) => i % 2 === column)
                    .map((item) => (
                      <ItemCover key={item.slug} item={item} className="rounded-xl shadow-2xl shadow-black/40" />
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
        <section aria-label="Danh sách" className="min-w-0">
          <RepoToolbar
            q={q}
            category={category}
            sort={sort}
            path="/skills"
            label={`Tìm trong ${current?.label ?? 'thư viện'}`}
            sorts={sorts}
            extra={{ type }}
          />
          <details key={`${type}|${category}`} className="mb-2 rounded-xl border border-line lg:hidden">
            <summary className="flex min-h-11 cursor-pointer items-center px-3 text-sm font-semibold">
              {current?.label}: {selected?.label ?? 'Tất cả'}
            </summary>
            <div className="max-h-[60vh] overflow-y-auto border-t border-line p-2">{menu}</div>
          </details>
          <p className="mb-3 text-[13px] text-muted">
            {number.format(data.total)} {current?.label}
            {selected && ` trong ${selected.label}`}
            {q && ` khớp “${q}”`}
          </p>
          {data.items.length === 0 ? (
            <p className="rounded-2xl border border-line p-8 text-center text-muted">
              Không có mục nào khớp.{' '}
              <Link href={href({ type })} className="text-accent underline">
                Xem tất cả
              </Link>
            </p>
          ) : (
            <LibraryGrid key={`${type}|${q}|${category}|${sort}`} filters={{ type, q, category, sort }} first={data} />
          )}
        </section>
      </div>
    </main>
  );
}
