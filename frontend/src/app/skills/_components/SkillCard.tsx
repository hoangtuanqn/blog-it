import Link from 'next/link';
import type { SkillCard as Skill } from '@/lib/types';

export const number = new Intl.NumberFormat('vi-VN');

export const skillHref = (skill: Skill) => `/skills/${skill.source.split('/')[0]}/${skill.name}`;

export function SkillCard({ skill }: { skill: Skill }) {
  return (
    <li className="relative flex flex-col rounded-2xl border border-line bg-card p-4 hover:border-accent focus-within:border-accent">
      <p className="flex items-center justify-between gap-2 text-xs font-semibold text-accent">
        {skill.categoryLabel}
        {skill.vi && <span className="ml-auto rounded-full bg-accent/10 px-2 py-0.5">Tiếng Việt</span>}
        {skill.official && <span className="rounded-full border border-line px-2 py-0.5 text-muted">Chính thức</span>}
      </p>
      <h2 className="mt-2 break-words text-base font-bold">
        {/* cả thẻ bấm được */}
        <Link href={skillHref(skill)} className="after:absolute after:inset-0">
          {skill.name}
        </Link>
      </h2>
      <p className="mt-1 line-clamp-3 text-[13px] text-muted" lang={skill.vi ? undefined : 'en'}>
        {skill.summary}
      </p>
      <p className="mt-auto flex flex-wrap items-center justify-between gap-x-3 pt-3 text-xs text-muted">
        <span className="break-all">{skill.source}</span>
        {skill.installs > 0 && (
          <span className="tabular-nums">
            <strong className="text-fg">{number.format(skill.installs)}</strong> lượt cài
            {skill.gain > 0 && <span className="text-accent"> ▲ {number.format(skill.gain)}</span>}
          </span>
        )}
      </p>
    </li>
  );
}
