import Link from 'next/link';
import { FaDownload, FaGithub } from 'react-icons/fa6';
import type { LibraryCard } from '@/lib/types';
import { ItemCover } from './ItemCover';

export const number = new Intl.NumberFormat('vi-VN');
const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 });

export const itemHref = (item: Pick<LibraryCard, 'type' | 'slug'>) =>
  `/skills/${item.type}/${item.slug.split('/').map(encodeURIComponent).join('/')}`;

export function ItemCard({ item }: { item: LibraryCard }) {
  return (
    <li className="group relative flex min-w-0 flex-col overflow-hidden rounded-xl border border-line bg-bg transition-colors hover:border-accent hover:shadow-lg hover:shadow-accent/10">
      <ItemCover item={item} className="border-b border-line dark:brightness-90" />
      {item.downloads > 0 && (
        <span className="absolute top-2 right-2 flex items-center gap-1.5 rounded-full bg-black/75 px-2.5 py-1 text-xs font-semibold text-white tabular-nums">
          <FaDownload aria-hidden="true" className="size-3" />
          {compact.format(item.downloads)}
          <span className="sr-only"> lượt tải</span>
        </span>
      )}
      <div className="flex flex-1 flex-col p-3.5">
        <h2 className="min-w-0 font-display text-[15px] leading-tight break-words">
          <Link href={itemHref(item)} className="after:absolute after:inset-0 after:rounded-xl group-hover:text-accent">
            {item.category && <span className="text-muted">{item.category}/</span>}
            <span className="font-bold">{item.name}</span>
          </Link>
        </h2>
        <p className="mt-2 line-clamp-3 text-[13px] leading-relaxed text-muted" lang="en">
          {item.description}
        </p>
        {item.categoryLabel && (
          <p className="mt-2 text-xs">
            <span className="rounded-full bg-accent/8 px-2.5 py-1 text-muted">{item.categoryLabel}</span>
          </p>
        )}
        <div className="mt-auto flex items-center justify-between gap-3 pt-3 text-xs text-muted">
          <span className="min-w-0 truncate">{item.author}</span>
          <a
            href={item.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Mở ${item.name} trên GitHub`}
            className="relative z-[1] ml-auto inline-flex min-h-8 shrink-0 items-center gap-1.5 rounded-full border border-field px-3 font-semibold text-fg hover:border-accent hover:text-accent"
          >
            <FaGithub aria-hidden="true" className="size-4" />
            GitHub
          </a>
        </div>
      </div>
    </li>
  );
}
