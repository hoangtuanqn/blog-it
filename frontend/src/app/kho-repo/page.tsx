import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { GuideButton, type GuideSection } from '@/components/ui/GuideButton';
import { CopyLinkButton } from '@/components/post/CopyLinkButton';
import { getRepos } from '@/lib/api';
import { pageMetadata } from '@/lib/seo';
import { CategoryMenu } from './_components/CategoryMenu';
import { RepoGrid } from './_components/RepoGrid';
import { RepoToolbar } from './_components/RepoToolbar';

type Params = { q?: string; category?: string; sort?: string; page?: string };
type Props = { searchParams: Promise<Params> };

const pageNumber = (value?: string) => Math.max(1, Math.floor(Number(value)) || 1);

const SUGGESTIONS = ['AI agent', 'tự host', 'system design', 'học lập trình', 'OCR'];

const stars = new Intl.NumberFormat('vi-VN');

function href(params: Params) {
  const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v) as [string, string][]).toString();
  return qs ? `/kho-repo?${qs}` : '/kho-repo';
}

// mỗi nhóm và mỗi trang tự là canonical để Google đọc link trong đó; trang tìm và sắp xếp vẫn gom về /kho-repo
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { q, category = '', sort, page } = await searchParams;
  const plain = !q && !sort;
  const current = plain ? pageNumber(page) : 1;
  const selected = plain && category ? (await getRepos({})).categories.find((c) => c.key === category) : undefined;
  const title = selected ? `Repo GitHub ${selected.label}` : 'Kho repo GitHub hay cho lập trình viên';
  return pageMetadata({
    title: current > 1 ? `${title}, trang ${current}` : title,
    description:
      'Repo GitHub chọn lọc theo chủ đề, có tóm tắt tiếng Việt, số sao và ngôn ngữ. Tìm nhanh công cụ bạn cần.',
    path: href({ category: selected?.key, page: current > 1 ? String(current) : '' }),
    image: '/kho-repo-cover.webp',
  });
}

const GUIDE: GuideSection[] = [
  {
    heading: 'Repo là gì?',
    text: 'Repo là nơi chứa mã nguồn và tài liệu của một dự án trên GitHub, tên viết dạng tác-giả/tên-dự-án. Số sao cho biết bao nhiêu người đánh dấu quan tâm.',
  },
  {
    heading: 'Kho này giúp gì?',
    text: 'Bạn có việc cần làm mà chưa biết đã có công cụ nào: tìm theo việc đó, đọc tóm tắt tiếng Việt rồi mới quyết định tải về.',
  },
  {
    heading: 'Cách dùng',
    steps: true,
    list: [
      'Gõ việc bạn cần vào ô tìm kiếm, hoặc chọn một nhóm.',
      'Mở một repo để xem nó làm được gì, dành cho ai và lưu ý gì.',
      'Bấm sang GitHub và làm theo hướng dẫn cài đặt của dự án.',
    ],
  },
  {
    heading: 'Trước khi cài',
    text: 'Xem giấy phép, ngày commit lần cuối và lưu ý trên trang repo. Chạy mã của người khác thì nên đọc hướng dẫn kỹ, nhiều sao chưa chắc là an toàn.',
  },
];

export default async function RepoPage({ searchParams }: Props) {
  const { q = '', category = '', sort = '', page } = await searchParams;
  const start = pageNumber(page);
  const [list, top] = await Promise.all([getRepos({ q, category, sort, page: String(start) }), getRepos({})]);
  const { items, total, all, categories } = list;
  // API hỏng thì báo lỗi, đừng để bot lập chỉ mục một trang rỗng
  if (start > 1 && all === 0) throw new Error('Không lấy được danh sách repo');
  if (start > 1 && items.length === 0) notFound();
  const selected = categories.find((c) => c.key === category);

  const menu = <CategoryMenu categories={categories} all={all} current={category} query={{ q, sort }} />;

  return (
    <main id="main" className="pb-20">
      <header className="relative overflow-hidden bg-stage text-white">
        <div className="max-w-7xl mx-auto grid items-center gap-10 px-4 py-5 lg:py-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <div className="relative z-10 min-w-0">
            <h1 className="font-display text-2xl md:text-4xl font-extrabold tracking-tight text-balance">
              Kho repo GitHub cho dân IT
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/90">
              Tìm công cụ mã nguồn mở có sẵn cho việc bạn đang làm, có tóm tắt tiếng Việt để hiểu trước khi tải.
            </p>
            <p className="mt-1.5 text-[13px] text-white/85">
              <strong className="text-sun tabular-nums">{stars.format(all)}</strong> dự án, chia theo việc bạn cần làm.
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
            <div className="mt-2 flex flex-wrap items-center gap-3 lg:block">
              <GuideButton label="Đây là gì? Cách dùng" title="Hướng dẫn dùng Kho repo" sections={GUIDE} />
              <div className="flex items-center gap-3 text-[13px] text-white/85 lg:mt-3">
                <span className="sr-only lg:not-sr-only">Chia sẻ kho repo này</span>
                <CopyLinkButton />
                <Link href="/kho-repo/tat-ca" className="inline-flex min-h-11 items-center underline hover:text-sun">
                  Danh sách A–Z
                </Link>
                <Link href="/kho-repo/tang-sao" className="inline-flex min-h-11 items-center underline hover:text-sun">
                  Đang tăng sao
                </Link>
              </div>
            </div>
          </div>
          {/* bức tường ảnh bìa của các repo nhiều sao nhất, chỉ để trang trí */}
          <div aria-hidden="true" className="relative hidden h-52 lg:block">
            <div className="absolute -inset-x-6 -top-16 grid -rotate-6 grid-cols-2 gap-4">
              {[0, 1].map((column) => (
                <div key={column} className={`space-y-4 ${column ? 'pt-16' : ''}`}>
                  {top.items
                    .filter((_, i) => i % 2 === column)
                    .slice(0, 3)
                    .map((repo) => (
                      // eslint-disable-next-line @next/next/no-img-element -- ảnh bìa lấy thẳng từ GitHub
                      <img
                        key={repo.name}
                        src={repo.cover}
                        alt=""
                        className="aspect-[2/1] w-full rounded-xl bg-white object-cover shadow-2xl shadow-black/40"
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
        <section aria-label="Danh sách repo" className="min-w-0">
          <RepoToolbar q={q} category={category} sort={sort} />
          {/* key đóng lại danh sách sau khi chọn nhóm */}
          <details key={category} className="mb-2 rounded-xl border border-line lg:hidden">
            <summary className="flex min-h-11 cursor-pointer items-center px-3 text-sm font-semibold">
              Nhóm: {selected?.label ?? 'Tất cả'}
            </summary>
            <div className="max-h-[60vh] overflow-y-auto border-t border-line p-2">{menu}</div>
          </details>
          <p className="mb-3 text-[13px] text-muted">
            {stars.format(total)} repo{selected && ` trong ${selected.label}`}
            {q && ` khớp “${q}”`}
            {start > 1 && (
              <>
                {`, trang ${start}. `}
                <Link href={href({ q, category, sort })} className="text-accent underline">
                  Xem từ đầu
                </Link>
              </>
            )}
          </p>
          {items.length === 0 ? (
            <p className="rounded-2xl border border-line p-8 text-center text-muted">
              Không có repo nào khớp.{' '}
              <Link href="/kho-repo" className="text-accent underline">
                Xem tất cả repo
              </Link>
            </p>
          ) : (
            <RepoGrid
              key={`${q}|${category}|${sort}|${start}`}
              filters={{ q, category, sort }}
              first={list}
              start={start}
            />
          )}
        </section>
      </div>
    </main>
  );
}
