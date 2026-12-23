import { FaCheck, FaCodeFork, FaDownload, FaGithub, FaGlobe } from 'react-icons/fa6';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getRepo } from '@/lib/api';
import { absUrl, breadcrumb, jsonLdString, pageMetadata } from '@/lib/seo';
import { renderMarkdown } from '@/lib/markdown';
import type { RepoDetail } from '@/lib/types';
import { PostTags } from '@/components/post/PostTags';
import { ShareLinks } from '@/components/post/ShareLinks';
import { CodeActions } from '../_components/CodeActions';
import { CopyCommand } from '../_components/CopyCommand';
import { LANGUAGE_COLORS, RepoCard } from '../_components/RepoCard';
import { Rich } from '../_components/Rich';
import { StarIcon } from '../_components/StarIcon';

type Props = { params: Promise<{ slug: string }> };

const number = new Intl.NumberFormat('vi-VN');
const plain = (text?: string) => text?.replaceAll('**', '');
const date = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium' });

// từ nối đứng cuối làm câu trông như bị đứt
const DANGLING = /(\s+(và|hoặc|hay|bằng|cho|với|trên|từ|để|của|có|theo|là|như|một|các|khi|qua|vào))+$/;

// cắt ở dấu phẩy nếu phần giữ lại đủ dài, không thì ở ranh giới từ
function clip(text: string, max: number) {
  if (text.length <= max) return text;
  const comma = text.lastIndexOf(',', max);
  const end = comma > max * 0.6 ? comma : text.lastIndexOf(' ', max);
  return text
    .slice(0, end)
    .replace(/[\s,:;.]+$/, '')
    .replace(DANGLING, '');
}

const MAX_CLAUSE = 80;

// tên repo đứng đầu vì người ta gõ “<tên> là gì”, sau mới tới nó làm được gì
function titleOf(repo: RepoDetail) {
  const lead = `${repo.name.split('/')[1]} là gì? `;
  const benefit = (repo.summary ?? repo.categoryLabel).split(/[:.]\s|\.$/)[0];
  const max = Math.max(30, 70 - lead.length);
  if (benefit.length <= max) return lead + benefit;
  // giữ trọn cụm đầu: Google tự thêm “…” còn hơn title đứt giữa ý ngay trên trang
  const [clause] = benefit.split(',');
  const whole = clause.length >= max * 0.6 && clause.length <= MAX_CLAUSE;
  return lead + (whole ? clause : clip(benefit, max));
}

const descriptionOf = (repo: RepoDetail) =>
  clip([repo.summary, plain(repo.detail?.intro)].filter(Boolean).join(' ') || repo.description, 155);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const repo = await getRepo((await params).slug);
  if (!repo) return {};
  const [, name] = repo.name.split('/');
  return {
    ...pageMetadata({
      title: titleOf(repo),
      description: descriptionOf(repo),
      path: `/kho-repo/${repo.slug}`,
      image: `/kho-repo/${repo.slug}/og`,
    }),
    keywords: [name, repo.name, ...repo.tags.split(',').filter(Boolean)],
    // thẻ có “18+” là repo người lớn: báo cho SafeSearch để nó không lọc lây sang phần còn lại của site
    ...(repo.tags.includes('18+') && { other: { rating: 'adult' } }),
  };
}

export default async function RepoDetailPage({ params }: Props) {
  const repo = await getRepo((await params).slug);
  if (!repo) notFound();
  const [owner, name] = repo.name.split('/');
  const github = `https://github.com/${repo.name}`;
  const tags = repo.tags.split(',').filter(Boolean);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareSourceCode',
    name: repo.name,
    description: descriptionOf(repo),
    url: absUrl(`/kho-repo/${repo.slug}`),
    codeRepository: github,
    programmingLanguage: repo.language || undefined,
    keywords: tags.join(', ') || undefined,
    inLanguage: 'vi',
    image: repo.cover || undefined,
    author: {
      '@type': 'Organization',
      name: owner,
      url: `https://github.com/${owner}`,
    },
    dateCreated: repo.bornAt || undefined,
    dateModified: repo.pushedAt || undefined,
  };
  const crumbs = breadcrumb([
    { name: 'Kho repo', url: absUrl('/kho-repo') },
    {
      name: repo.categoryLabel,
      url: absUrl(`/kho-repo?category=${repo.category}`),
    },
    { name: repo.name, url: absUrl(`/kho-repo/${repo.slug}`) },
  ]);
  const { meta } = repo;
  const day = (iso: string) => (iso ? date.format(new Date(iso)) : '');
  // NOASSERTION: GitHub thấy file giấy phép nhưng không nhận ra loại
  const license = meta?.license === 'NOASSERTION' ? 'Giấy phép riêng' : meta?.license || 'Chưa rõ';
  // sao, fork, ngôn ngữ và ngày commit đã có ở đầu trang nên không lặp lại
  const facts = [
    ['Giấy phép', meta ? license : ''],
    ['Bản phát hành mới', meta?.release ? [meta.release, day(meta.releasedAt)].filter(Boolean).join(', ') : ''],
    ['Issue đang mở', meta?.issues === undefined ? '' : number.format(meta.issues)],
    ['Ngày tạo', day(repo.bornAt)],
  ].filter(([, value]) => value);
  const homepage = meta?.homepage && /^https?:\/\//.test(meta.homepage) ? meta.homepage : '';

  const chip = 'inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5';
  const outline = 'border border-field hover:border-accent hover:text-accent';
  const sections = [
    ['Dành cho ai?', repo.detail?.audience],
    ['Dùng khi nào?', repo.detail?.when],
    ['Điểm nổi bật', repo.detail?.points],
  ].filter((section): section is [string, string[]] => !!section[1]?.length);

  const links = [
    ['Mở trên GitHub', github, FaGithub, 'bg-accent text-onacc hover:opacity-85'],
    ['Tải file ZIP', `${github}/archive/HEAD.zip`, FaDownload, outline],
    ...(homepage ? [['Trang chủ dự án', homepage, FaGlobe, outline] as const] : []),
  ] as const;

  const actions = links.map(([label, href, Icon, style]) => (
    <a
      key={label}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      className={`grid h-11 flex-1 place-items-center rounded-full ${style}`}
    >
      <Icon aria-hidden="true" className="size-5" />
    </a>
  ));

  // cùng khung với trang bài viết: chuyên mục và ngày, tiêu đề, câu dẫn, tác giả, chia sẻ, rồi thân bài và cột phụ
  return (
    <main id="main" className="max-w-6xl mx-auto px-4 pt-8 pb-20">
      {[jsonLd, crumbs].map((data, n) => (
        <script key={n} type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(data) }} />
      ))}
      <article>
        <div className="flex flex-wrap items-center justify-between gap-x-4">
          {/* giống đầu bài viết: máy tính chỉ có tên chủ đề, điện thoại thêm icon về trang gốc */}
          <nav aria-label="Breadcrumb" className="text-sm font-semibold">
            <ol className="flex items-center gap-1">
              <li className="lg:hidden">
                <Link
                  href="/kho-repo"
                  aria-label="Kho repo"
                  className="-ml-2 grid h-11 w-8 place-items-center text-muted hover:text-fg"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12 3 2 12h3v8h5v-6h4v6h5v-8h3z" />
                  </svg>
                </Link>
              </li>
              <li aria-hidden="true" className="text-muted lg:hidden">
                /
              </li>
              <li>
                <Link
                  href={`/kho-repo?category=${repo.category}`}
                  className="inline-flex min-h-11 items-center px-1 text-accent lg:px-0 lg:font-bold lg:uppercase lg:tracking-wide lg:hover:underline"
                >
                  {repo.categoryLabel}
                </Link>
              </li>
            </ol>
          </nav>
          {repo.pushedAt && (
            <p className="text-sm text-muted">
              Commit lần cuối <time dateTime={repo.pushedAt}>{date.format(new Date(repo.pushedAt))}</time>
            </p>
          )}
        </div>

        <header className="mt-2">
          <h1 className="font-display text-3xl md:text-[2.6rem] font-extrabold leading-[1.2] tracking-tight break-words">
            {name}
          </h1>
          <p className="mt-4 max-w-3xl text-lg text-muted" lang={repo.summary ? 'vi' : 'en'}>
            {repo.summary ?? repo.description}
          </p>
          <ul aria-label="Số liệu chính" className="mt-4 flex flex-wrap gap-2 text-sm font-semibold">
            <li className={chip}>
              <StarIcon />
              {number.format(repo.stars)} sao
            </li>
            {meta?.forks !== undefined && (
              <li className={chip}>
                <FaCodeFork aria-hidden="true" className="text-muted" />
                {number.format(meta.forks)} fork
              </li>
            )}
            {repo.language && (
              <li className={chip}>
                <span
                  aria-hidden="true"
                  className="size-2.5 rounded-full"
                  style={{
                    background: LANGUAGE_COLORS[repo.language] ?? 'rgb(var(--muted))',
                  }}
                />
                {repo.language}
              </li>
            )}
          </ul>
          {!!meta?.badges?.length && (
            <ul aria-label="Badge của repo" className="mt-4 flex flex-wrap items-center gap-2">
              {meta.badges.map((badge) => (
                <li key={badge.src}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- badge là SVG của bên thứ ba */}
                  <img
                    src={badge.src}
                    alt={badge.alt || 'Badge'}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-5 w-auto max-w-full"
                  />
                </li>
              ))}
            </ul>
          )}
          {repo.archived ? <p className="mt-2 font-semibold">Repo này đã ngừng phát triển.</p> : null}
          <div className="mt-5 border-b border-line pb-5">
            <a
              href={`https://github.com/${owner}`}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-3 text-sm"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- ảnh đại diện lấy thẳng từ GitHub */}
              <img
                src={`https://github.com/${owner}.png?size=88`}
                alt=""
                width={44}
                height={44}
                className="size-11 rounded-full border border-line bg-white"
              />
              <span className="font-semibold group-hover:text-accent lg:text-base lg:text-accent">{owner}</span>
            </a>
          </div>
          <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Chia sẻ repo">
            <ShareLinks url={absUrl(`/kho-repo/${repo.slug}`)} />
          </div>
          {/* mobile: cột phụ nằm cuối trang nên nút thao tác phải có ở đây */}
          <div className="mt-4 flex gap-2 lg:hidden">{actions}</div>
        </header>

        <div className="mt-6 grid gap-12 lg:grid-cols-[minmax(0,1fr)_17rem] xl:gap-16">
          <div className="min-w-0">
            <div className="article text-muted [&_h2]:text-fg [&_strong]:text-fg [&>h2:first-child]:!mt-0">
              {repo.detail && (
                <>
                  <h2>{name} là gì?</h2>
                  <aside className="callout" data-variant="summary">
                    <strong className="callout-label">Tóm tắt</strong>
                    <p>
                      <Rich text={repo.detail.intro} />
                    </p>
                  </aside>
                </>
              )}
              <figure className="my-8">
                {/* eslint-disable-next-line @next/next/no-img-element -- ảnh bìa lấy thẳng từ GitHub */}
                <img
                  src={repo.cover}
                  alt={`Ảnh giới thiệu ${repo.name} trên GitHub`}
                  width={1280}
                  height={640}
                  className="aspect-[2/1] w-full rounded-2xl bg-white object-cover ring-1 ring-line"
                />
              </figure>
            </div>
            {sections.map(([title, items]) => (
              <section key={title} className="mt-10">
                <h2 className="font-display text-2xl font-bold tracking-tight">{title}</h2>
                <ul className="mt-4 grid gap-3">
                  {items.map((item) => (
                    <li key={item} className="flex gap-3 leading-relaxed text-muted [&_strong]:text-fg">
                      <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-accent/10 text-accent">
                        <FaCheck aria-hidden="true" className="size-3" />
                      </span>
                      <span>
                        <Rich text={item} />
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
            {repo.detail?.guide && (
              <>
                <CodeActions />
                <div
                  className="article mt-10 text-muted [&_h2]:text-fg [&_h3]:text-fg [&_strong]:text-fg"
                  dangerouslySetInnerHTML={{ __html: renderMarkdown(repo.detail.guide).sections.join('') }}
                />
              </>
            )}
            <div className="article mt-10 text-muted [&_h2]:text-fg [&_strong]:text-fg [&>h2:first-child]:!mt-0">
              {repo.detail?.note && (
                <aside className="callout" data-variant="info">
                  <strong className="callout-label">Lưu ý trước khi dùng</strong>
                  <p>
                    <Rich text={repo.detail.note} />
                  </p>
                </aside>
              )}
              <h2>Tải mã nguồn</h2>
            </div>
            <CopyCommand command={`git clone ${github}.git`} />
            <PostTags tags={tags} hrefOf={(tag) => `/kho-repo?q=${encodeURIComponent(tag)}`} />
          </div>

          <aside className="self-start rounded-2xl border border-line p-5 max-lg:w-full lg:[@media(min-height:800px)]:sticky lg:[@media(min-height:800px)]:top-16">
            <h2 className="font-display font-bold">Thông tin repo</h2>
            <p className="mt-1 text-xs text-muted">Số liệu lấy từ GitHub.</p>
            <div className="my-3 flex gap-2 max-lg:hidden">{actions}</div>
            <dl className="mt-2 divide-y divide-line border-t border-line text-sm">
              {facts.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 py-2.5">
                  <dt className="text-muted">{label}</dt>
                  <dd className="text-right font-semibold break-words">{value}</dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>
      </article>

      {repo.related.length > 0 && (
        <section className="mt-16 border-t border-line pt-10" aria-labelledby="rel">
          <h2 id="rel" className="font-display text-2xl font-extrabold tracking-tight">
            Repo liên quan
          </h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {repo.related.map((item) => (
              <RepoCard key={item.name} repo={item} />
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
