import { CategoryIcon } from '@/app/kho-repo/_components/CategoryIcon';
import type { LibraryCard } from '@/lib/types';

/** Bìa dựng giống ảnh giới thiệu repo của GitHub; ảnh thật thì mọi mục đều giống nhau vì chung một repo. */
export function ItemCover({ item, className = '' }: { item: LibraryCard; className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`flex aspect-[2/1] w-full flex-col justify-between overflow-hidden bg-white text-slate-900 ${className}`}
    >
      <div className="min-w-0 px-5 pt-5">
        <p className="truncate text-sm text-slate-500">{item.category || item.type}/</p>
        <p className="line-clamp-2 font-display text-xl font-extrabold leading-tight break-words">{item.name}</p>
      </div>
      <div className="flex items-end justify-between px-5 pb-3">
        <p className="text-xs text-slate-500">claude-code-templates</p>
        <span className="text-slate-400 [&>svg]:size-10">
          <CategoryIcon name={item.type} />
        </span>
      </div>
      <div className="h-2 shrink-0 bg-accent" />
    </div>
  );
}
