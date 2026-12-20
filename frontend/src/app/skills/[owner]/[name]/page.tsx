import type { Metadata } from 'next';
import Link from 'next/link';
import { FaCheck, FaDownload, FaGithub, FaXmark } from 'react-icons/fa6';
import { StarIcon } from '@/app/kho-repo/_components/StarIcon';
import { notFound } from 'next/navigation';
import { ShareLinks } from '@/components/post/ShareLinks';
import { getSkill } from '@/lib/api';
import { renderMarkdown } from '@/lib/markdown';
import { absUrl, breadcrumb, jsonLdString, pageMetadata } from '@/lib/seo';
import { SkillCover } from '../../_components/SkillCover';
import { InstallTabs } from '../../_components/InstallTabs';
import { SkillSource } from '../../_components/SkillSource';
import { PromptList } from '../../_components/PromptList';
import { number, SkillCard } from '../../_components/SkillCard';

type Props = { params: Promise<{ owner: string; name: string }> };

async function load(params: Props['params']) {
  const { owner, name } = await params;
  const skill = await getSkill(owner, name);
  if (!skill) notFound();
  return { skill, path: `/skills/${owner}/${name}` };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { skill, path } = await load(params);
  const meta = pageMetadata({
    title: `${skill.name}: skill làm gì, prompt mẫu và cách cài`,
    description: skill.summary,
    path,
  });
  // trang chỉ có chữ của người khác thì không cho lên Google
  return skill.detail ? meta : { ...meta, robots: { index: false, follow: true } };
}

const prose = 'article text-muted [&_h2]:text-fg [&_h3]:text-fg [&_strong]:text-fg [&>h2:first-child]:!mt-0';
const html = (markdown: string) => ({ __html: renderMarkdown(markdown).sections.join('') });

const SCRIPT = /\.(py|sh|js|mjs|cjs|ts|ps1)$/;

const heading = 'mt-10 font-display text-2xl font-bold tracking-tight';

function Checks({ title, items, icon: Icon = FaCheck }: { title: string; items: string[]; icon?: typeof FaCheck }) {
  return (
    <section>
      <h2 className={heading}>{title}</h2>
      <ul className="mt-4 grid gap-3">
        {items.map((item) => (
          <li key={item} className="flex gap-3 leading-relaxed text-muted">
            <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-accent/10 text-accent">
              <Icon aria-hidden="true" className="size-3" />
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Weeks({ weeks }: { weeks: number[] }) {
  const max = Math.max(...weeks, 1);
  return (
    <div
      role="img"
      aria-label={`Lượt cài ${weeks.length} tuần gần đây: ${weeks.map((n) => number.format(n)).join(', ')}`}
      className="mt-2 flex h-20 items-end gap-1"
    >
      {weeks.map((value, i) => (
        <span
          key={i}
          title={number.format(value)}
          className="flex-1 rounded-t bg-accent/70"
          style={{ height: `${Math.max(4, (value / max) * 100)}%` }}
        />
      ))}
    </div>
  );
}

// cùng khung với trang chi tiết Kho repo
export default async function SkillPage({ params }: Props) {
  const { skill, path } = await load(params);
  const { detail, files } = skill;
  const scripts = files.filter((file) => SCRIPT.test(file));
  const owner = skill.source.split('/')[0];
  const github = `https://github.com/${skill.source}/blob/HEAD/${skill.path}`;
  const crumbs = breadcrumb([
    { name: 'Agent Skills', url: absUrl('/skills') },
    { name: skill.categoryLabel, url: absUrl(`/skills?category=${skill.category}`) },
    { name: skill.name, url: absUrl(path) },
  ]);
  const chip = 'inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5';
  const facts = [
    ['Nguồn', skill.source],
    ['Giấy phép', skill.license || 'Chưa rõ'],
    ['Số file', String(files.length)],
    ['File script', scripts.length ? String(scripts.length) : 'Không có'],
  ];
  const actions = [
    ['Mở trên GitHub', github, FaGithub, 'bg-accent text-onacc hover:opacity-85'],
    [
      'Tải file ZIP của repo',
      `https://github.com/${skill.source}/archive/HEAD.zip`,
      FaDownload,
      'border border-field hover:border-accent hover:text-accent',
    ],
  ].map(([label, href, Icon, style]) => {
    const I = Icon as typeof FaGithub;
    return (
      <a
        key={label as string}
        href={href as string}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={label as string}
        title={label as string}
        className={`grid h-11 flex-1 place-items-center rounded-full ${style}`}
      >
        <I aria-hidden="true" className="size-5" />
      </a>
    );
  });

  return (
    <main id="main" className="mx-auto max-w-6xl px-4 pt-8 pb-20">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(crumbs) }} />
      <article>
        <nav aria-label="Breadcrumb" className="text-sm font-semibold">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/skills" className="inline-flex min-h-11 items-center text-muted hover:text-fg">
                Skills
              </Link>
            </li>
            <li aria-hidden="true" className="text-muted">
              /
            </li>
            <li>
              <Link
                href={`/skills?category=${skill.category}`}
                className="inline-flex min-h-11 items-center text-accent hover:underline lg:font-bold lg:uppercase lg:tracking-wide"
              >
                {skill.categoryLabel}
              </Link>
            </li>
          </ol>
        </nav>

        <header className="mt-2">
          <h1 className="font-display text-3xl md:text-[2.6rem] font-extrabold leading-[1.2] tracking-tight break-words">
            {skill.name}
          </h1>
          <p className="mt-4 max-w-3xl text-lg text-muted" lang={detail ? 'vi' : 'en'}>
            {skill.summary}
          </p>
          <ul aria-label="Số liệu chính" className="mt-4 flex flex-wrap gap-2 text-sm font-semibold">
            {skill.installs > 0 && (
              <li className={chip}>
                <FaDownload aria-hidden="true" className="text-muted" />
                {number.format(skill.installs)} lượt cài
              </li>
            )}
            {skill.stars !== null && (
              <li className={chip}>
                <StarIcon />
                {number.format(skill.stars)} sao
              </li>
            )}
            {skill.official && <li className={chip}>Chính thức</li>}
          </ul>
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
          <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Chia sẻ skill">
            <ShareLinks url={absUrl(path)} />
          </div>
          <div className="mt-4 flex gap-2 lg:hidden">{actions}</div>
        </header>

        <div className="mt-6 grid gap-12 lg:grid-cols-[minmax(0,1fr)_17rem] xl:gap-16">
          <div className="min-w-0">
            {detail ? (
              <div className={prose}>
                <h2>{skill.name} là gì?</h2>
                <aside className="callout" data-variant="summary">
                  <strong className="callout-label">Tóm tắt</strong>
                  <p>{detail.intro}</p>
                </aside>
              </div>
            ) : (
              <p className="rounded-xl border border-line p-4 text-sm text-muted">
                Skill này chưa có bản tiếng Việt. Bên dưới là lệnh cài và nội dung gốc.
              </p>
            )}
            <SkillCover skill={skill} className="mt-8 rounded-2xl ring-1 ring-line" />

            <h2 className={heading}>Cài đặt</h2>
            <InstallTabs source={skill.source} name={skill.name} />

            {detail && (
              <>
                <h2 className={heading}>Prompt mẫu để dùng thử</h2>
                <p className="mt-1 text-sm text-muted">Gợi ý theo nội dung skill, hãy đổi theo việc của bạn.</p>
                <PromptList prompts={detail.prompts} />
                <Checks title="Dùng khi nào?" items={detail.useWhen} />
                <Checks title="Khi nào không nên dùng?" items={detail.notWhen} icon={FaXmark} />
                {detail.guide ? (
                  <div className={`mt-10 ${prose}`} dangerouslySetInnerHTML={html(detail.guide)} />
                ) : (
                  <Checks title="Cách hoạt động" items={detail.steps} />
                )}
                {detail.note && (
                  <div className={`mt-10 ${prose}`}>
                    <aside className="callout" data-variant="info">
                      <strong className="callout-label">Lưu ý trước khi dùng</strong>
                      <p>{detail.note}</p>
                    </aside>
                  </div>
                )}
              </>
            )}

            <h2 className={heading}>Nội dung SKILL.md</h2>
            {skill.markdown ? (
              <SkillSource
                markdown={skill.markdown}
                translation={
                  detail?.translation && <div className={prose} dangerouslySetInnerHTML={html(detail.translation)} />
                }
                note={
                  <>
                    Bản gốc tiếng Anh từ {skill.source}, giấy phép {skill.license}
                    {detail?.translation && '; bản tiếng Việt do tuanitz.com dịch'}.{' '}
                    <a href={github} target="_blank" rel="noopener noreferrer" className="text-accent underline">
                      Xem trên GitHub
                    </a>
                  </>
                }
              />
            ) : (
              <p className="mt-2 text-sm text-muted">
                Repo không ghi giấy phép cho đăng lại.{' '}
                <a href={github} target="_blank" rel="noopener noreferrer" className="text-accent underline">
                  Đọc SKILL.md trên GitHub
                </a>
              </p>
            )}
          </div>

          <aside
            aria-label="Thông tin skill"
            className="self-start rounded-2xl border border-line p-5 max-lg:w-full lg:[@media(min-height:800px)]:sticky lg:[@media(min-height:800px)]:top-16"
          >
            <h2 className="font-display font-bold">Thông tin skill</h2>
            <div className="my-3 flex gap-2 max-lg:hidden">{actions}</div>
            <dl className="mt-2 divide-y divide-line border-t border-line text-sm">
              {facts.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 py-2.5">
                  <dt className="shrink-0 text-muted">{label}</dt>
                  <dd className="min-w-0 text-right font-semibold break-words">{value}</dd>
                </div>
              ))}
            </dl>
            {skill.weeks.length > 1 && (
              <div className="border-t border-line pt-3">
                <h3 className="text-sm text-muted">Lượt cài theo tuần</h3>
                <Weeks weeks={skill.weeks} />
              </div>
            )}
            {skill.repoSlug && (
              <Link
                href={`/kho-repo/${skill.repoSlug}`}
                className="mt-4 flex min-h-11 items-center justify-center rounded-full border border-field text-sm font-semibold hover:border-accent hover:text-accent"
              >
                Xem bài về repo này
              </Link>
            )}
          </aside>
        </div>
      </article>

      {skill.related.length > 0 && (
        <section className="mt-16 border-t border-line pt-10" aria-labelledby="rel">
          <h2 id="rel" className="font-display text-2xl font-extrabold tracking-tight">
            Skill liên quan
          </h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {skill.related.map((item) => (
              <SkillCard key={`${item.source}/${item.name}`} skill={item} />
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
