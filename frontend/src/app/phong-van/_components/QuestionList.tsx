import Link from 'next/link';
import { PracticedMark } from './Practiced';
import { LevelBadge, LockIcon } from './ui';

type Row = {
  id: number;
  href: string;
  title: string;
  level: string;
  position: number;
  locked: boolean;
  note?: string;
};

export function QuestionList({ rows }: { rows: Row[] }) {
  return (
    <ol className="space-y-2">
      {rows.map((row) => (
        <li key={row.id}>
          <Link
            href={row.href}
            prefetch={false}
            className="flex items-center gap-4 rounded-2xl border border-line px-4 py-3.5 transition hover:border-accent hover:bg-card"
          >
            <PracticedMark id={row.id} position={row.position} />
            <span className="min-w-0 flex-1">
              <span className="block font-medium text-pretty">{row.title}</span>
              <span className="mt-1.5 flex items-center gap-2 text-xs text-muted">
                <LevelBadge level={row.level} />
                {row.note}
              </span>
            </span>
            {row.locked && (
              <span className="flex items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-bold text-amber-700 dark:text-amber-300">
                <LockIcon className="h-3.5 w-3.5" />
                VIP
              </span>
            )}
          </Link>
        </li>
      ))}
    </ol>
  );
}
