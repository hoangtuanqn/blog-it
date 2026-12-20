import type { Metadata } from 'next';
import Link from 'next/link';
import { CategoryMenu } from '@/app/kho-repo/_components/CategoryMenu';
import { RepoToolbar } from '@/app/kho-repo/_components/RepoToolbar';
import { CopyLinkButton } from '@/components/post/CopyLinkButton';
import { getLibrary } from '@/lib/api';
import { pageMetadata } from '@/lib/seo';
import { ItemCard, number } from './_components/ItemCard';

export const metadata: Metadata = pageMetadata({
  title: 'Skill, agent, command và MCP cho Claude Code',
  description: 'Thư viện skill, agent, command, MCP, hook cho Claude Code: tìm theo danh mục, chép lệnh cài.',
  path: '/skills',
});

type Params = { type?: string; q?: string; category?: string; sort?: string; page?: string };

function href(params: Params) {
  const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v) as [string, string][]).toString();
  return qs ? `/skills?${qs}` : '/skills';
}

const pager =
  'inline-flex min-h-11 items-center rounded-full border border-field px-6 text-sm font-semibold hover:border-accent hover:text-accent';

export default async function SkillsPage({ searchParams }: { searchParams: Promise<Params> }) {
  const { type = '', q = '', category = '', sort = '', page = '' } = await searchParams;
  const data = await getLibrary({ type, q, category, sort, page });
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
      <header className="bg-stage text-white">
        <div className="max-w-7xl mx-auto px-4 py-5 lg:py-8">
          <h1 className="font-display text-2xl md:text-4xl font-extrabold tracking-tight text-balance">
            Skill, agent và công cụ cho Claude Code
          </h1>
          <p className="mt-2 max-w-xl text-sm text-white/85">
            <strong className="text-sun tabular-nums">{number.format(total)}</strong> mục mã nguồn mở, cài bằng một
            lệnh.
          </p>
          <div className="mt-3 flex items-center gap-3 text-[13px] text-white/85">
            <span>Chia sẻ thư viện này</span>
            <CopyLinkButton />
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
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {data.items.map((item) => (
                <ItemCard key={item.slug} item={item} />
              ))}
            </ul>
          )}
          {data.pages > 1 && (
            <nav aria-label="Phân trang" className="mt-8 flex items-center justify-center gap-4">
              {data.page > 1 && (
                <Link href={href({ type, q, category, sort, page: String(data.page - 1) })} className={pager}>
                  Trước
                </Link>
              )}
              <span className="text-sm text-muted tabular-nums">
                {data.page} / {data.pages}
              </span>
              {data.page < data.pages && (
                <Link href={href({ type, q, category, sort, page: String(data.page + 1) })} className={pager}>
                  Tiếp
                </Link>
              )}
            </nav>
          )}
        </section>
      </div>
    </main>
  );
}
