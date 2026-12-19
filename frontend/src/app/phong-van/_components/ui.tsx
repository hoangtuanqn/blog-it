import Link from 'next/link';

const LEVEL_STYLES: Record<string, string> = {
  Fresher: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
  Junior: 'bg-sky-500/10 text-sky-700 dark:text-sky-300',
  Mid: 'bg-amber-500/10 text-amber-700 dark:text-amber-300',
  Senior: 'bg-rose-500/10 text-rose-700 dark:text-rose-300',
};

export function LevelBadge({ level }: { level: string }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${LEVEL_STYLES[level] ?? ''}`}>
      {level}
    </span>
  );
}

export function LockIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}

export function Crumbs({ items }: { items: { name: string; href?: string }[] }) {
  return (
    <nav aria-label="Đường dẫn" className="min-w-0 pt-3 text-sm text-muted md:pt-8">
      <ol className="flex flex-wrap items-center gap-x-2">
        {items.map((item, i) => (
          <li key={item.name} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden="true">/</span>}
            {item.href ? (
              <Link href={item.href} className="py-2.5 hover:text-accent transition">
                {item.name}
              </Link>
            ) : (
              <span aria-current="page">{item.name}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

const iconProps = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2.2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
} as const;

export function SearchIcon() {
  return (
    <svg {...iconProps} className="h-4 w-4 shrink-0">
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-4-4" />
    </svg>
  );
}

export function CopyIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <rect x="9" y="9" width="12" height="12" rx="2" />
      <path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" />
    </svg>
  );
}

export function CheckIcon() {
  return (
    <svg {...iconProps} className="h-4 w-4 shrink-0">
      <path d="M5 13l4 4L19 7" />
    </svg>
  );
}

const LEVEL_BARS: Record<string, string> = {
  Fresher: 'bg-emerald-500',
  Junior: 'bg-sky-500',
  Mid: 'bg-amber-500',
  Senior: 'bg-rose-500',
};

/** Đề này khó cỡ nào: tỷ lệ số câu theo cấp độ. */
export function LevelBar({ levels }: { levels: Record<string, number> }) {
  const present = Object.keys(LEVEL_BARS).filter((level) => levels[level]);
  return (
    <span className="block">
      <span className="flex h-2 gap-0.5 overflow-hidden rounded-full" aria-hidden="true">
        {present.map((level) => (
          <span key={level} className={LEVEL_BARS[level]} style={{ flexGrow: levels[level] }} />
        ))}
      </span>
      <span className="mt-2 flex flex-wrap gap-x-3 text-xs text-muted">
        {present.map((level) => (
          <span key={level} className="flex items-center gap-1">
            <span className={`h-2 w-2 rounded-full ${LEVEL_BARS[level]}`} aria-hidden="true" />
            {level} {levels[level]}
          </span>
        ))}
      </span>
    </span>
  );
}

export const PASS_SCORE = 8;

export const scoreTone = (score: number) =>
  score >= PASS_SCORE
    ? 'text-emerald-700 dark:text-emerald-400'
    : score >= 5
      ? 'text-amber-700 dark:text-amber-400'
      : 'text-rose-700 dark:text-rose-400';

/** Vòng điểm nhỏ cạnh câu hỏi đã được chấm. */
export function ScoreRing({ score, className = 'h-9 w-9 text-xs' }: { score: number; className?: string }) {
  return (
    <span className={`relative grid shrink-0 place-items-center font-bold tabular-nums ${className}`}>
      <svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90" aria-hidden="true">
        <circle cx="18" cy="18" r="16" fill="none" strokeWidth="3.5" className="stroke-line" />
        <circle
          cx="18"
          cy="18"
          r="16"
          fill="none"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinecap="round"
          pathLength="10"
          strokeDasharray={`${score} 10`}
          className={scoreTone(score)}
        />
      </svg>
      {score}
      <span className="sr-only"> trên 10 điểm</span>
    </span>
  );
}
