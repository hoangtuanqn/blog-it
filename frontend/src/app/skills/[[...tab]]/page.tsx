import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CopyCommand } from '@/app/kho-repo/_components/CopyCommand';
import { getSkills } from '@/lib/api';
import { pageMetadata } from '@/lib/seo';
import type { Skill } from '@/lib/types';

const TABS = {
  '': {
    label: 'Cài nhiều nhất',
    api: 'top',
    title: 'Agent Skills được cài nhiều nhất',
    description: 'Bảng xếp hạng skill cho Claude Code, Codex, Cursor theo lượt cài trên skills.sh, kèm lệnh cài.',
  },
  'dang-tang': {
    label: 'Đang tăng trong tuần',
    api: 'growing',
    title: 'Agent Skills đang tăng nhanh trong tuần',
    description: 'Skill có lượt cài tuần này tăng nhiều nhất so với tuần trước, theo số liệu skills.sh.',
  },
  'repo-tang-sao': {
    label: 'Repo tăng sao',
    api: 'repos',
    title: 'Repo GitHub tăng sao nhanh trong 7 ngày',
    description: 'Repo mã nguồn mở được thêm nhiều sao nhất trong 7 ngày gần đây.',
  },
} as const;

type Props = { params: Promise<{ tab?: string[] }> };

async function current(params: Props['params']) {
  const { tab = [] } = await params;
  const key = tab.join('/');
  if (!(key in TABS)) notFound();
  return { key, ...TABS[key as keyof typeof TABS] };
}

const path = (key: string) => (key ? `/skills/${key}` : '/skills');

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const tab = await current(params);
  return pageMetadata({ title: tab.title, description: tab.description, path: path(tab.key) });
}

const number = new Intl.NumberFormat('vi-VN');

function Row({ item, rank }: { item: Skill; rank: number }) {
  const [owner] = item.source.split('/');
  return (
    <li className="flex gap-3 border-b border-line py-4">
      <span className="w-7 shrink-0 text-right text-sm font-semibold tabular-nums text-muted">{rank}</span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4">
          <h2 className="min-w-0 break-words text-base font-bold">
            {item.repoSlug ? (
              <Link href={`/kho-repo/${item.repoSlug}`} className="hover:text-accent hover:underline">
                {item.name ?? item.source}
              </Link>
            ) : (
              <a
                href={`https://github.com/${item.source}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-accent hover:underline"
              >
                {item.name ?? item.source} ↗
              </a>
            )}
          </h2>
          <p className="text-[13px] tabular-nums text-muted">
            {item.installs === undefined ? (
              <>
                <strong className="text-fg">+{number.format(item.gain)}</strong> sao trong {item.days} ngày, tổng{' '}
                {number.format(item.stars ?? 0)}
              </>
            ) : (
              <>
                <strong className="text-fg">{number.format(item.installs)}</strong> lượt cài, tuần này{' '}
                {number.format(item.weekly ?? 0)}
                {item.gain > 0 && ` (+${number.format(item.gain)})`}
              </>
            )}
          </p>
        </div>
        {item.name && (
          <p className="text-[13px] text-muted">
            {item.source}
            {item.official && ` · ${owner} phát hành chính thức`}
          </p>
        )}
        {item.summary && <p className="mt-1 text-[13px] text-muted">{item.summary}</p>}
        {item.name && <CopyCommand command={`npx skills add ${item.source} --skill ${item.name}`} />}
      </div>
    </li>
  );
}

export default async function SkillsPage({ params }: Props) {
  const tab = await current(params);
  const { items } = await getSkills(tab.api);

  return (
    <main id="main" className="mx-auto max-w-3xl px-4 pt-6 pb-20">
      <h1 className="font-display text-2xl font-extrabold tracking-tight text-balance md:text-4xl">{tab.title}</h1>
      <p className="mt-2 text-muted">
        <strong className="text-fg">Agent skill</strong> là gói hướng dẫn để AI viết code (Claude Code, Codex, Cursor…)
        làm một việc theo đúng cách. Cài bằng một lệnh.
      </p>
      <nav aria-label="Bảng xếp hạng" className="mt-4 flex gap-2 overflow-x-auto [scrollbar-width:none]">
        {Object.entries(TABS).map(([key, { label }]) => (
          <Link
            key={key}
            href={path(key)}
            aria-current={key === tab.key ? 'page' : undefined}
            className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-line px-4 text-sm font-semibold hover:border-accent aria-[current=page]:border-accent aria-[current=page]:text-accent"
          >
            {label}
          </Link>
        ))}
      </nav>
      {items.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-line p-8 text-center text-muted">
          {tab.api === 'repos' ? 'Đang gom số sao, cần ít nhất hai ngày dữ liệu.' : 'Chưa có dữ liệu.'}{' '}
          <Link href="/kho-repo" className="text-accent underline">
            Xem Kho repo
          </Link>
        </p>
      ) : (
        <ol className="mt-2">
          {items.map((item, i) => (
            <Row key={`${item.source}/${item.name}`} item={item} rank={i + 1} />
          ))}
        </ol>
      )}
    </main>
  );
}
