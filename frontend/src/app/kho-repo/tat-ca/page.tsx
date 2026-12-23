import type { Metadata } from 'next';
import Link from 'next/link';
import { getRepoNames, getRepos } from '@/lib/api';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Danh sách repo GitHub theo chủ đề, xếp từ A đến Z',
  description: 'Toàn bộ repo trong Kho repo, chia theo chủ đề và xếp theo tên. Bấm một repo để đọc tóm tắt tiếng Việt.',
  path: '/kho-repo/tat-ca',
});

// bot không bấm “Tải thêm”, trang này để mọi repo đều có một link nội bộ
export default async function AllReposPage() {
  const [repos, { categories }] = await Promise.all([getRepoNames(), getRepos({})]);
  if (!repos.length || !categories.length) throw new Error('Không lấy được danh sách repo');
  const short = (name: string) => name.split('/')[1];

  return (
    <main id="main" className="mx-auto max-w-7xl px-4 pt-6 pb-20">
      <h1 className="font-display text-2xl font-extrabold tracking-tight md:text-4xl">Tất cả repo theo chủ đề</h1>
      <p className="mt-2 text-sm text-muted">
        <Link href="/kho-repo" className="text-accent underline">
          Về Kho repo
        </Link>{' '}
        để tìm theo việc bạn cần làm.
      </p>
      {categories.map((category) => (
        <section key={category.key} className="mt-8">
          <h2 className="font-display text-lg font-bold">
            {category.label} <span className="text-sm font-normal text-muted">({category.count})</span>
          </h2>
          <ul className="mt-2 grid gap-x-6 text-[13px] sm:grid-cols-2 lg:grid-cols-4">
            {repos
              .filter((repo) => repo.category === category.key)
              .sort((a, b) => short(a.name).localeCompare(short(b.name)))
              .map((repo) => (
                <li key={repo.slug} className="min-w-0">
                  <Link
                    href={`/kho-repo/${repo.slug}`}
                    prefetch={false}
                    title={repo.name}
                    className="flex min-h-11 items-center break-all hover:text-accent hover:underline sm:min-h-8"
                  >
                    {short(repo.name)}
                  </Link>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
