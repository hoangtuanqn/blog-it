import Link from 'next/link';
import { FaDownload, FaGithub } from 'react-icons/fa6';
import type { SkillCard as Skill } from '@/lib/types';
import { SkillCover } from './SkillCover';

export const number = new Intl.NumberFormat('vi-VN');
const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 });

export const skillHref = (skill: Skill) => `/skills/${skill.source.split('/')[0]}/${skill.name}`;

// cùng khung với RepoCard của Kho repo
export function SkillCard({ skill }: { skill: Skill }) {
  return (
    <li className="group relative flex min-w-0 flex-col overflow-hidden rounded-xl border border-line bg-bg transition-colors hover:border-accent hover:shadow-lg hover:shadow-accent/10">
      <SkillCover skill={skill} className="border-b border-line dark:brightness-90" />
      {skill.installs > 0 && (
        <span className="absolute top-2 right-2 flex items-center gap-1.5 rounded-full bg-black/75 px-2.5 py-1 text-xs font-semibold text-white tabular-nums">
          <FaDownload aria-hidden="true" className="size-3" />
          {compact.format(skill.installs)}
          <span className="sr-only"> lượt cài</span>
        </span>
      )}
      <div className="flex flex-1 flex-col p-3.5">
        <h2 className="min-w-0 font-display text-[15px] font-bold leading-tight break-words">
          <Link
            href={skillHref(skill)}
            className="after:absolute after:inset-0 after:rounded-xl group-hover:text-accent"
          >
            <span className="text-muted">{skill.source.split('/')[0]}/</span>
            {skill.name}
          </Link>
        </h2>
        <p className="mt-2 line-clamp-3 text-[13px] leading-relaxed text-muted" lang={skill.vi ? 'vi' : 'en'}>
          {skill.summary}
        </p>
        <p className="mt-2 text-xs">
          <span className="rounded-full bg-accent/8 px-2.5 py-1 text-muted">{skill.categoryLabel}</span>
        </p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-3 text-xs text-muted">
          <span className={`min-w-0 truncate ${skill.vi ? 'font-semibold text-accent' : ''}`}>
            {skill.vi ? 'Có tiếng Việt' : skill.official ? 'Chính thức' : ''}
          </span>
          <a
            href={`https://github.com/${skill.source}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Mở ${skill.source} trên GitHub`}
            className="relative z-[1] inline-flex min-h-8 shrink-0 items-center gap-1.5 rounded-full border border-field px-3 font-semibold text-fg hover:border-accent hover:text-accent"
          >
            <FaGithub aria-hidden="true" className="size-4" />
            GitHub
          </a>
        </div>
      </div>
    </li>
  );
}
