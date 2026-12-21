'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useState } from 'react';
import { findLibrary } from '@/api-requests/library';
import { findRepos } from '@/api-requests/repos';
import { itemHref } from '@/app/ai-templates/_components/ItemCard';
import { ResultsSkeleton } from '@/components/ui/ResultsSkeleton';
import { SmartFrame } from '@/components/ui/SmartSearchUI';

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
  const message = query.error?.message;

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

export function SmartResults({ state }: { state: SmartState }) {
  if (!state.asked) return null;
  const { data, error, isFetching, message } = state;

  return (
    <SmartFrame onClose={state.close}>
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
    </SmartFrame>
  );
}
