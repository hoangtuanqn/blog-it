import type { Metadata } from 'next';
import Link from 'next/link';
import { getStarRepos } from '@/lib/api';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Repo GitHub tăng sao nhanh trong 7 ngày',
  description: 'Repo mã nguồn mở được thêm nhiều sao nhất trong 7 ngày gần đây.',
  path: '/kho-repo/tang-sao',
});

const number = new Intl.NumberFormat('vi-VN');

export default async function StarReposPage() {
  const { items } = await getStarRepos();
  return (
    <main id="main" className="mx-auto max-w-3xl px-4 pt-6 pb-20">
      <h1 className="font-display text-2xl font-extrabold tracking-tight md:text-4xl">
        Repo tăng sao nhanh trong 7 ngày
      </h1>
      {items.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-line p-8 text-center text-muted">
          Đang gom số sao, cần ít nhất hai ngày dữ liệu.{' '}
          <Link href="/kho-repo" className="text-accent underline">
            Xem Kho repo
          </Link>
        </p>
      ) : (
        <ol className="mt-4 list-decimal pl-6">
          {items.map((repo) => (
            <li key={repo.source} className="border-b border-line py-3">
              <Link
                href={repo.repoSlug ? `/kho-repo/${repo.repoSlug}` : `https://github.com/${repo.source}`}
                className="font-bold break-all hover:text-accent hover:underline"
              >
                {repo.source}
              </Link>
              <p className="text-[13px] text-muted tabular-nums">
                <strong className="text-fg">+{number.format(repo.gain)}</strong> sao trong {repo.days} ngày, tổng{' '}
                {number.format(repo.stars)}
              </p>
              {repo.summary && <p className="text-[13px] text-muted">{repo.summary}</p>}
            </li>
          ))}
        </ol>
      )}
    </main>
  );
}
