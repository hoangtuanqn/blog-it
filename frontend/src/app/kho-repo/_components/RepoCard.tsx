import Link from 'next/link';
import { FaGithub } from 'react-icons/fa6';
import { StarIcon } from './StarIcon';
import type { Repo } from '@/lib/types';

// màu theo GitHub Linguist
export const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: '#3178c6',
  JavaScript: '#f1e05a',
  Python: '#3572a5',
  Go: '#00add8',
  Rust: '#dea584',
  Java: '#b07219',
  'C++': '#f34b7d',
  C: '#555555',
  'C#': '#178600',
  PHP: '#4f5d95',
  Ruby: '#701516',
  Swift: '#f05138',
  Kotlin: '#a97bff',
  Shell: '#89e051',
  HTML: '#e34c26',
  'Jupyter Notebook': '#da5b0b',
  Vue: '#41b883',
  Dart: '#00b4ab',
};

const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 });

export function RepoCard({ repo }: { repo: Repo }) {
  const [owner, name] = repo.name.split('/');
  return (
    <li className="group relative flex flex-col overflow-hidden rounded-xl border border-line bg-bg transition-colors hover:border-accent hover:shadow-lg hover:shadow-accent/10">
      {/* eslint-disable-next-line @next/next/no-img-element -- ảnh bìa lấy thẳng từ GitHub */}
      <img
        src={repo.cover || `https://opengraph.githubassets.com/1/${repo.name}`}
        alt=""
        width={1280}
        height={640}
        loading="lazy"
        className="aspect-[2/1] w-full border-b border-line bg-card object-cover dark:brightness-90"
      />
      {/* nền tối đặc để đọc được trên mọi ảnh bìa */}
      <span className="absolute top-2 right-2 flex items-center gap-1 rounded-full bg-black/75 px-2.5 py-1 text-xs font-semibold text-white tabular-nums">
        <StarIcon className="size-3.5" />
        {compact.format(repo.stars)}
        <span className="sr-only"> sao</span>
      </span>
      <div className="flex flex-1 flex-col p-3.5">
        <h2 className="min-w-0 font-display text-[15px] leading-tight break-words">
          {/* after:inset-0 cho cả thẻ bấm được, tên vẫn là nhãn của link */}
          <Link
            href={`/kho-repo/${repo.slug}`}
            className="after:absolute after:inset-0 after:rounded-xl group-hover:text-accent"
          >
            <span className="text-muted">{owner}/</span>
            <span className="font-bold">{name}</span>
          </Link>
        </h2>
        <p className="mt-2 line-clamp-3 text-[13px] leading-relaxed text-muted" lang={repo.summary ? 'vi' : 'en'}>
          {repo.summary ?? repo.description}
        </p>
        {repo.archived ? <p className="mt-2 text-xs font-semibold text-muted">Đã ngừng phát triển</p> : null}
        {/* nổi trên lớp phủ bấm-cả-thẻ để tag bấm được riêng */}
        <ul aria-label="Từ khóa" className="relative z-[1] mt-2 mb-auto flex flex-wrap gap-1.5">
          {repo.tags
            .split(',')
            .filter(Boolean)
            .map((tag) => (
              <li key={tag}>
                <Link
                  href={`/kho-repo?q=${encodeURIComponent(tag)}`}
                  className="inline-flex min-h-8 items-center rounded-full bg-accent/8 px-2.5 text-xs text-muted hover:text-accent sm:min-h-6"
                >
                  {tag}
                </Link>
              </li>
            ))}
        </ul>
        <div className="mt-auto flex items-center justify-between gap-3 pt-3 text-xs text-muted">
          <span className="flex items-center gap-2">
            {repo.language && (
              <>
                <span
                  aria-hidden="true"
                  className="size-2.5 rounded-full"
                  style={{ background: LANGUAGE_COLORS[repo.language] ?? 'rgb(var(--muted))' }}
                />
                {repo.language}
              </>
            )}
          </span>
          <a
            href={`https://github.com/${repo.name}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Mở ${repo.name} trên GitHub`}
            className="relative z-[1] ml-auto inline-flex min-h-8 items-center gap-1.5 rounded-full border border-field px-3 font-semibold text-fg hover:border-accent hover:text-accent"
          >
            <FaGithub aria-hidden="true" className="size-4" />
            GitHub
          </a>
        </div>
      </div>
    </li>
  );
}
