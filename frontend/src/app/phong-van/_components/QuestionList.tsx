import Link from 'next/link';
import { PracticedMark } from './Practiced';
import { LevelBadge, LockIcon, ScoreRing } from './ui';

type Row = {
  id: number;
  href: string;
  title: string;
  level: string;
  position: number;
  locked: boolean;
  note?: string;
  best?: number | null;
};

export function QuestionList({ rows }: { rows: Row[] }) {
  return (
    <ol className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-bg empty:hidden">
      {rows.map((row) => (
        <li key={row.id}>
          <Link
            href={row.href}
            prefetch={false}
            className="group relative flex items-center gap-4 px-4 py-4 transition before:absolute before:inset-y-0 before:left-0 before:w-1 before:scale-y-0 before:bg-accent before:transition hover:bg-accent/5 hover:before:scale-y-100 focus-visible:before:scale-y-100 md:px-5"
          >
            <PracticedMark id={row.id} position={row.position} />
            <span className="min-w-0 flex-1">
              <span className="block font-medium leading-snug text-pretty group-hover:text-accent">{row.title}</span>
              <span className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted">
                <LevelBadge level={row.level} />
                {row.note}
              </span>
            </span>
            {row.best != null && <ScoreRing score={row.best} />}
            {row.locked ? (
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-sun/20 text-amber-700 dark:text-sun">
                <LockIcon />
                <span className="sr-only">Đáp án dành cho VIP</span>
              </span>
            ) : (
              <span
                className="shrink-0 text-muted transition group-hover:translate-x-1 group-hover:text-accent"
                aria-hidden="true"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
                  <path d="M9 6l6 6-6 6" />
                </svg>
              </span>
            )}
          </Link>
        </li>
      ))}
    </ol>
  );
}
