'use client';

import { useQuery } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import Link from 'next/link';
import { useState } from 'react';
import { findLibrary } from '@/api-requests/library';
import { findRepos } from '@/api-requests/repos';
import { itemHref } from '@/app/ai-templates/_components/ItemCard';
import { ResultsSkeleton } from '@/components/ui/ResultsSkeleton';
import { SparkleIcon } from '@/components/ui/SparkleIcon';

const MIN_LENGTH = 3;

type Props = { kind: 'repos' | 'library'; q: string; type?: string };

async function search({ kind, q, type = '' }: Props) {
  if (kind === 'repos') {
    const { items, ai } = await findRepos(q);
    return {
      ai,
      items: items.map((repo) => ({
        id: repo.name,
        href: `/kho-repo/${repo.slug}`,
        title: repo.name,
        meta: repo.language,
        reason: repo.reason,
      })),
    };
  }
  const { items, ai } = await findLibrary(q, type);
  return {
    ai,
    items: items.map((item) => ({
      id: `${item.type}/${item.slug}`,
      href: itemHref(item),
      title: item.name,
      meta: item.categoryLabel,
      reason: item.reason,
    })),
  };
}

export function useSmartSearch(props: Props) {
  const q = props.q.trim();
  const ready = q.length >= MIN_LENGTH;
  // chỉ hiện kết quả của đúng câu đã bấm tìm, đổi câu hay nhóm thì tự đóng
  const [askedKey, setAskedKey] = useState('');
  const key = `${props.type ?? ''}|${q}`;
  const asked = askedKey === key;
  const query = useQuery({
    queryKey: ['smart-search', props.kind, props.type, q],
    queryFn: () => search({ ...props, q }),
    enabled: asked && ready,
    retry: false,
  });
  const message = isAxiosError<{ error?: string }>(query.error) ? query.error.response?.data.error : undefined;

  return {
    ready,
    asked,
    ...query,
    message,
    ask: () => (asked ? query.refetch() : setAskedKey(key)),
    close: () => setAskedKey(''),
  };
}

export type SmartState = ReturnType<typeof useSmartSearch>;

export function SmartButton({ state }: { state: SmartState }) {
  const tip = state.ready ? 'Tìm thông minh bằng AI' : 'Gõ việc bạn cần làm, rồi bấm để AI tìm giúp';

  return (
    <div className="group relative">
      <button
        type="button"
        aria-label={tip}
        aria-disabled={!state.ready || state.isFetching}
        onClick={() => state.ready && !state.isFetching && state.ask()}
        className="relative grid size-11 place-items-center rounded-lg text-accent transition hover:bg-bg aria-disabled:cursor-not-allowed aria-disabled:text-muted"
      >
        {state.isFetching ? (
          <span
            aria-hidden="true"
            className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none"
          />
        ) : (
          <SparkleIcon />
        )}
        <span aria-hidden="true" className="absolute right-2 top-2 flex size-2">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-75 motion-reduce:animate-none" />
          <span className="relative inline-flex size-2 rounded-full bg-accent" />
        </span>
      </button>
      <span
        role="tooltip"
        className="pointer-events-none absolute right-0 top-full z-30 mt-1 w-max max-w-56 rounded-lg bg-fg px-2.5 py-1.5 text-xs text-bg opacity-0 shadow-lg transition group-focus-within:opacity-100 group-hover:opacity-100"
      >
        <span className="font-semibold">Mới · </span>
        {tip}
      </span>
    </div>
  );
}

export function SmartResults({ state }: { state: SmartState }) {
  if (!state.asked) return null;
  const { data, error, isFetching, message } = state;

  return (
    <section
      aria-label="Kết quả tìm thông minh"
      className="mb-4 overflow-hidden rounded-xl border border-accent/40 bg-bg shadow-md shadow-accent/10"
    >
      <div className="flex items-center gap-2 bg-accent/10 px-3 py-2 text-sm font-semibold">
        <span className="text-accent">
          <SparkleIcon />
        </span>
        Tìm thông minh
        <button
          type="button"
          aria-label="Đóng kết quả tìm thông minh"
          onClick={state.close}
          className="ml-auto grid size-11 place-items-center rounded-lg text-muted hover:bg-bg hover:text-fg pointer-fine:size-8"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 fill-none stroke-current stroke-2">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>
      <div role="status">
        {isFetching && !data && <ResultsSkeleton thumb={false} />}
        {error && !isFetching && <p className="p-4 text-sm">{message ?? 'Không tìm được, bấm lại để thử.'}</p>}
        {data && !data.items.length && (
          <p className="p-4 text-sm">
            Chưa có mục nào hợp với việc này. Bạn thử mô tả theo cách khác, hoặc bỏ bớt chi tiết.
          </p>
        )}
        {data && data.items.length > 0 && (
          <>
            {!data.ai && <p className="px-4 pt-3 text-sm">AI đang bận, đây là các mục có thể liên quan.</p>}
            <ol className="divide-y divide-line">
              {data.items.map((item, index) => (
                <li key={item.id} className="group relative px-4 py-3 transition hover:bg-card">
                  <p className="flex flex-wrap items-center gap-2 text-xs text-muted">
                    {data.ai && index === 0 && (
                      <span className="rounded-full bg-accent px-2.5 py-0.5 font-semibold text-bg">Hợp nhất</span>
                    )}
                    {item.meta && <span className="font-mono font-bold text-accent">{item.meta}</span>}
                  </p>
                  <h3 className="mt-1 break-words text-base font-bold leading-snug">
                    <Link href={item.href} className="after:absolute after:inset-0 group-hover:text-accent">
                      {item.title}
                    </Link>
                  </h3>
                  {item.reason && <p className="mt-1 text-sm text-muted">{item.reason}</p>}
                </li>
              ))}
            </ol>
          </>
        )}
      </div>
    </section>
  );
}
