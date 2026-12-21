import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { FaDownload, FaGithub } from 'react-icons/fa6';
import { CopyCommand } from '@/app/kho-repo/_components/CopyCommand';
import { ShareLinks } from '@/components/post/ShareLinks';
import { getLibraryItem } from '@/lib/api';
import { absUrl, pageMetadata } from '@/lib/seo';
import { InstallTabs } from '../_components/InstallTabs';
import { FileViewer } from '../_components/FileViewer';
import { ItemCard, itemHref, number } from '../_components/ItemCard';

type Props = { params: Promise<{ slug: string[] }> };

// đoạn đầu trùng tên loại thì là loại đó, còn lại là danh mục của Skills
const OTHER_TYPES = [
  'agents',
  'commands',
  'mcps',
  'plugins',
  'hooks',
  'settings',
  'loops',
  'mods',
  'sandbox',
  'templates',
];

async function load(params: Props['params']) {
  const parts = (await params).slug.map(decodeURIComponent);
  const type = OTHER_TYPES.includes(parts[0]) ? parts.shift()! : 'skills';
  const item = await getLibraryItem(type, parts.join('/'));
  if (!item) notFound();
  return item;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = await load(params);
  // tên trùng nhau nhiều (README, package…) nên title kèm danh mục cho khỏi giống nhau
  return pageMetadata({
    title: `${item.name}: ${item.typeLabel} ${item.categoryLabel} cho Claude Code`,
    description: item.description.slice(0, 155),
    path: itemHref(item),
    image: itemHref(item).replace('/ai-templates/', '/ai-templates/og/'),
  });
}

export default async function ItemPage({ params }: Props) {
  const item = await load(params);
  const chip = 'inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5';
  return (
    <main id="main" className="mx-auto max-w-4xl px-4 pt-8 pb-20">
      <article>
        <nav aria-label="Breadcrumb" className="text-sm font-semibold">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link
                href={`/ai-templates?type=${item.type}`}
                className="inline-flex min-h-11 items-center text-muted hover:text-fg"
              >
                {item.typeLabel}
              </Link>
            </li>
            <li aria-hidden="true" className="text-muted">
              /
            </li>
            <li>
              <Link
                href={`/ai-templates?type=${item.type}&category=${item.category}`}
                className="inline-flex min-h-11 items-center text-accent hover:underline"
              >
                {item.categoryLabel}
              </Link>
            </li>
          </ol>
        </nav>

        <h1 className="mt-2 font-display text-3xl md:text-[2.6rem] font-extrabold leading-[1.2] tracking-tight break-words">
          {item.name}
        </h1>
        <p className="mt-4 text-lg text-muted" lang={item.vi ? 'vi' : 'en'}>
          {item.description}
        </p>
        <ul aria-label="Thông tin" className="mt-4 flex flex-wrap gap-2 text-sm font-semibold">
          {item.downloads > 0 && (
            <li className={chip}>
              <FaDownload aria-hidden="true" className="text-muted" />
              {number.format(item.downloads)} lượt tải
            </li>
          )}
          <li className={chip}>{item.typeLabel}</li>
          <li className={chip}>{item.categoryLabel}</li>
          {item.author && <li className={chip}>{item.author}</li>}
        </ul>
        <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Chia sẻ">
          <ShareLinks url={absUrl(itemHref(item))} />
        </div>

        {item.detailVi && (
          <section className="mt-10 space-y-6 text-[15px] leading-relaxed">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight">Giúp được gì?</h2>
              <p className="mt-2">{item.detailVi.use}</p>
            </div>
            <div>
              <h3 className="font-bold">Nên dùng khi</h3>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                {item.detailVi.when.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-bold">Cần chuẩn bị</h3>
              <p className="mt-2">{item.detailVi.need}</p>
            </div>
            <div>
              <h3 className="font-bold">Cài xong, thử nói với AI</h3>
              <p className="mt-2 border-l-4 border-accent pl-4">“{item.detailVi.ask}”</p>
            </div>
            <div className="rounded-xl border border-line bg-card p-4">
              <p>
                <strong>Lưu ý:</strong> {item.detailVi.note}
              </p>
            </div>
          </section>
        )}
        {item.install && (
          <>
            <h2 className="mt-10 font-display text-2xl font-bold tracking-tight">Lệnh cài đặt</h2>
            {item.type === 'skills' && item.sourceUrl.endsWith('/SKILL.md') ? (
              <InstallTabs command={item.install} sourceUrl={item.sourceUrl} />
            ) : (
              <CopyCommand command={item.install} />
            )}
          </>
        )}
        <a
          href={item.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full border border-field px-5 text-sm font-semibold hover:border-accent hover:text-accent"
        >
          <FaGithub aria-hidden="true" className="size-4" />
          {item.sourceUrl.startsWith('https://github.com/') ? 'Xem trên GitHub' : 'Xem trang gốc'}
        </a>

        {item.content && (
          <FileViewer key={item.slug} content={item.content} files={item.files} sourceUrl={item.sourceUrl} />
        )}
      </article>

      {item.related.length > 0 && (
        <section className="mt-16 border-t border-line pt-10" aria-labelledby="rel">
          <h2 id="rel" className="font-display text-2xl font-extrabold tracking-tight">
            Cùng danh mục
          </h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {item.related.map((related) => (
              <ItemCard key={related.slug} item={related} />
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
