import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CopyLinkButton } from '@/components/post/CopyLinkButton';
import { getSkill } from '@/lib/api';
import { renderMarkdown } from '@/lib/markdown';
import { absUrl, breadcrumb, jsonLdString, pageMetadata } from '@/lib/seo';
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

const heading = 'mt-8 font-display text-xl font-bold';

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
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

export default async function SkillPage({ params }: Props) {
  const { skill, path } = await load(params);
  const { detail, files } = skill;
  const scripts = files.filter((file) => SCRIPT.test(file));
  const github = `https://github.com/${skill.source}/blob/HEAD/${skill.path}`;
  const crumbs = breadcrumb([
    { name: 'Blog', url: absUrl('/') },
    { name: 'Agent Skills', url: absUrl('/skills') },
    { name: skill.name, url: absUrl(path) },
  ]);

  return (
    <main id="main" className="mx-auto max-w-6xl px-4 pt-6 pb-20">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(crumbs) }} />
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm font-semibold">
        <Link href="/skills" className="inline-flex min-h-11 items-center text-muted hover:text-accent">
          Skills
        </Link>
        <span aria-hidden="true" className="text-muted">
          /
        </span>
        <Link
          href={`/skills?category=${skill.category}`}
          className="inline-flex min-h-11 items-center text-accent hover:underline"
        >
          {skill.categoryLabel}
        </Link>
      </nav>

      <h1 className="font-display text-3xl font-extrabold tracking-tight break-words md:text-4xl">{skill.name}</h1>
      <p className="mt-2 max-w-3xl text-lg text-muted" lang={detail ? undefined : 'en'}>
        {skill.summary}
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted">
        <span>
          {skill.source}
          {skill.official && ' · chính thức'}
        </span>
        {skill.installs > 0 && (
          <span>
            <strong className="text-fg tabular-nums">{number.format(skill.installs)}</strong> lượt cài
          </span>
        )}
        {skill.stars !== null && (
          <span>
            <strong className="text-fg tabular-nums">{number.format(skill.stars)}</strong> sao
          </span>
        )}
        <CopyLinkButton />
      </div>

      <div className="mt-6 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="min-w-0">
          {detail ? (
            <>
              <div className="article">
                <div className="callout" data-variant="summary">
                  <p className="callout-label">Tóm tắt</p>
                  <p>{detail.intro}</p>
                </div>
              </div>
              <h2 className={heading}>Prompt mẫu để dùng thử</h2>
              <p className="mt-1 text-[13px] text-muted">Gợi ý theo nội dung skill, hãy đổi theo việc của bạn.</p>
              <PromptList prompts={detail.prompts} />
            </>
          ) : (
            <p className="rounded-xl border border-line p-4 text-sm text-muted">
              Skill này chưa có bản tiếng Việt. Bên dưới là lệnh cài và nội dung gốc.
            </p>
          )}

          <h2 className={heading}>Cài đặt</h2>
          <InstallTabs source={skill.source} name={skill.name} />

          {detail && (
            <>
              <div className="grid gap-x-8 sm:grid-cols-2">
                <section>
                  <h2 className={heading}>Nên dùng khi</h2>
                  <Bullets items={detail.useWhen} />
                </section>
                <section>
                  <h2 className={heading}>Không nên dùng khi</h2>
                  <Bullets items={detail.notWhen} />
                </section>
              </div>
              {detail.guide ? (
                <div className={`mt-10 ${prose}`} dangerouslySetInnerHTML={html(detail.guide)} />
              ) : (
                <>
                  <h2 className={heading}>Cách hoạt động</h2>
                  <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm">
                    {detail.steps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                </>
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

        <aside aria-label="Thông tin skill" className="space-y-4">
          <div className="rounded-2xl border border-line p-4">
            <h2 className="text-sm font-bold">Trước khi cài</h2>
            {detail?.note && <p className="mt-2 text-[13px]">{detail.note}</p>}
            <p className="mt-2 text-[13px] text-muted">
              {scripts.length
                ? `Thư mục skill có ${scripts.length} file script mà AI có thể chạy.`
                : 'Thư mục skill không kèm file script.'}
            </p>
            <details className="mt-2 text-[13px]">
              <summary className="flex min-h-11 cursor-pointer items-center font-semibold">
                {files.length} file trong skill
              </summary>
              <ul className="max-h-60 overflow-auto break-all text-muted">
                {files.map((file) => (
                  <li key={file}>{file}</li>
                ))}
              </ul>
            </details>
          </div>
          {skill.weeks.length > 1 && (
            <div className="rounded-2xl border border-line p-4">
              <h2 className="text-sm font-bold">Lượt cài theo tuần</h2>
              <Weeks weeks={skill.weeks} />
              <p className="mt-2 text-[13px] text-muted">Tuần gần nhất: {number.format(skill.weekly)}</p>
            </div>
          )}
          {skill.repoSlug && (
            <Link
              href={`/kho-repo/${skill.repoSlug}`}
              className="flex min-h-11 items-center justify-center rounded-full border border-line text-sm font-semibold hover:border-accent hover:text-accent"
            >
              Xem bài về repo này
            </Link>
          )}
        </aside>
      </div>

      {skill.related.length > 0 && (
        <section aria-label="Skill cùng nhóm">
          <h2 className={heading}>Skill cùng nhóm</h2>
          <ul className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {skill.related.map((item) => (
              <SkillCard key={`${item.source}/${item.name}`} skill={item} />
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
