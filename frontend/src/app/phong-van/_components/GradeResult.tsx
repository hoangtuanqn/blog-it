import type { Grade } from '@/lib/interview';
import { Confetti } from './Confetti';
import { PASS_SCORE } from './ui';

/** Nhận xét của AI cho một câu trả lời. */
export function GradeResult({ grade, quiet }: { grade: Omit<Grade, 'remaining'>; quiet?: boolean }) {
  const { score, covered, missing, wrong, better } = grade;
  const tone =
    score >= 7
      ? 'text-emerald-700 dark:text-emerald-400'
      : score >= 4
        ? 'text-accent'
        : 'text-rose-700 dark:text-rose-400';
  const rows = [
    ...covered.map((text) => ({ text, label: 'Đúng', mark: '✓', color: 'text-emerald-700 dark:text-emerald-400' })),
    ...wrong.map((text) => ({ text, label: 'Sai', mark: '✕', color: 'text-rose-700 dark:text-rose-400' })),
    ...missing.map((text) => ({ text, label: 'Còn thiếu', mark: '+', color: 'text-muted' })),
  ];
  return (
    <div className="mt-5">
      {!quiet && score >= PASS_SCORE && <Confetti />}
      <p className="leading-relaxed">
        <span className={`mr-2 font-display text-2xl font-extrabold ${tone}`}>{score}/10</span>
        {better}
      </p>
      <ul className="mt-3 space-y-1.5">
        {rows.map((row) => (
          <li key={row.label + row.text} className="flex gap-2.5">
            <span className={`w-4 shrink-0 text-center font-bold ${row.color}`} aria-hidden="true">
              {row.mark}
            </span>
            <span>
              <span className="sr-only">{row.label}: </span>
              {row.text}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
