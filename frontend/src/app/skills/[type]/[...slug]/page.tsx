import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { FaDownload, FaGithub } from 'react-icons/fa6';
import { CopyCommand } from '@/app/kho-repo/_components/CopyCommand';
import { ShareLinks } from '@/components/post/ShareLinks';
import { getLibraryItem } from '@/lib/api';
import { absUrl, pageMetadata } from '@/lib/seo';
import { CopyButton } from '../../_components/CopyButton';
import { ItemCard, itemHref, number } from '../../_components/ItemCard';

type Props = { params: Promise<{ type: string; slug: string[] }> };

async function load(params: Props['params']) {
  const { type, slug } = await params;
  const item = await getLibraryItem(type, slug.map(decodeURIComponent).join('/'));
  if (!item) notFound();
  return item;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = await load(params);
  return {
    ...pageMetadata({
      title: `${item.name}: ${item.typeLabel} cho Claude Code`,
      description: item.description.slice(0, 155),
      path: itemHref(item),
    }),
    // nội dung là của thư viện nguồn: không cho lên Google để khỏi bị coi là trang chép
    robots: { index: false, follow: true },
  };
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
                href={`/skills?type=${item.type}`}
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
                href={`/skills?type=${item.type}&category=${item.category}`}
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

        {item.install && (
          <>
            <h2 className="mt-10 font-display text-2xl font-bold tracking-tight">Lệnh cài đặt</h2>
            <CopyCommand command={item.install} />
          </>
        )}
        <a
          href={item.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full border border-field px-5 text-sm font-semibold hover:border-accent hover:text-accent"
        >
          <FaGithub aria-hidden="true" className="size-4" />
          Xem trên GitHub
        </a>

        {item.content && (
          <>
            <div className="mt-10 flex items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-bold tracking-tight">Nội dung template</h2>
              <CopyButton text={item.content} label="Chép nội dung" />
            </div>
            {/* file của người khác: chỉ hiện dạng chữ, không dựng HTML */}
            <pre
              // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- vùng cuộn phải tới được bằng bàn phím
              tabIndex={0}
              aria-label="Nội dung template"
              className="mt-3 max-h-[36rem] overflow-auto whitespace-pre-wrap break-words rounded-xl border border-line bg-card p-4 font-mono text-xs leading-relaxed"
            >
              {item.content}
            </pre>
          </>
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
