import Link from 'next/link';
import { FaDownload } from 'react-icons/fa6';
import type { LibraryCard } from '@/lib/types';

export const number = new Intl.NumberFormat('vi-VN');

// loại Skills không lặp chữ “skills” trong đường dẫn: /ai-templates/<danh mục>/<tên>
export const itemHref = (item: Pick<LibraryCard, 'type' | 'slug'>) =>
  `/ai-templates/${item.type === 'skills' ? '' : `${item.type}/`}${item.slug.split('/').map(encodeURIComponent).join('/')}`;

export function ItemCard({ item }: { item: LibraryCard }) {
  return (
    <li className="group relative flex min-w-0 flex-col rounded-xl border border-line p-3.5 transition-colors hover:border-accent hover:shadow-lg hover:shadow-accent/10">
      <div className="flex items-center justify-between gap-3 text-xs text-muted">
        <span className="min-w-0 truncate rounded-full bg-accent/8 px-2.5 py-1">{item.categoryLabel}</span>
        {item.downloads > 0 && (
          <span className="flex shrink-0 items-center gap-1.5 tabular-nums">
            <FaDownload aria-hidden="true" className="size-3" />
            {number.format(item.downloads)}
            <span className="sr-only"> lượt tải</span>
          </span>
        )}
      </div>
      <h2 className="mt-3 font-display text-[15px] font-bold leading-tight break-words">
        <Link href={itemHref(item)} className="after:absolute after:inset-0 after:rounded-xl group-hover:text-accent">
          {item.name}
        </Link>
      </h2>
      <p className="mt-2 line-clamp-3 text-[13px] leading-relaxed text-muted" lang={item.vi ? 'vi' : 'en'}>
        {item.description}
      </p>
      {item.author && <p className="mt-auto truncate pt-3 text-xs text-muted">{item.author}</p>}
    </li>
  );
}
