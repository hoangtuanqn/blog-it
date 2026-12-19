import Link from 'next/link';
import type { RepoList } from '@/lib/types';
import { CategoryIcon } from './CategoryIcon';

type Props = {
  categories: RepoList['categories'];
  all: number;
  current: string | null;
  query?: { q?: string; sort?: string };
};

const number = new Intl.NumberFormat('vi-VN');

export function CategoryMenu({ categories, all, current, query = {} }: Props) {
  const item = (key: string, label: string, count: number) => {
    const qs = new URLSearchParams(
      Object.entries({ ...query, category: key }).filter(([, v]) => v) as [string, string][],
    ).toString();
    return (
      <li key={key}>
        <Link
          href={qs ? `/kho-repo?${qs}` : '/kho-repo'}
          aria-current={current === key ? 'page' : undefined}
          className="flex min-h-11 items-center justify-between gap-2 rounded-lg px-3 py-1.5 text-[13px] leading-snug hover:bg-card aria-[current]:bg-accent aria-[current]:font-semibold aria-[current]:text-onacc lg:min-h-8"
        >
          <span className="flex items-center gap-2.5">
            <CategoryIcon name={key} />
            {label}
          </span>
          <span className="tabular-nums opacity-80">{number.format(count)}</span>
        </Link>
      </li>
    );
  };
  return (
    <nav aria-label="Nhóm repo" className="space-y-4">
      <ul>{item('', 'Tất cả', all)}</ul>
      {[...new Set(categories.map((c) => c.group))].map((group) => (
        <div key={group}>
          <h3 className="px-3 pb-1 font-display text-[13px] font-bold">{group}</h3>
          <ul className="space-y-0.5 text-muted">
            {categories.filter((c) => c.group === group).map((c) => item(c.key, c.label, c.count))}
          </ul>
        </div>
      ))}
    </nav>
  );
}
