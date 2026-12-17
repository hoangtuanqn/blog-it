'use client';

import { useQuery } from '@tanstack/react-query';
import { fetchAttempts } from '@/api-requests/interview';
import { ScoreRing } from './ui';

const when = (at: number) =>
  new Date(at).toLocaleString('vi-VN', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' });

/** Các lần đã trả lời câu này, mới nhất ở trên. */
export function AttemptHistory({ id }: { id: number }) {
  const { data } = useQuery({ queryKey: ['attempts', id], queryFn: () => fetchAttempts(id) });
  if (!data?.length) return null;
  return (
    <details className="group mt-4 rounded-2xl border border-line px-4">
      <summary className="flex min-h-12 cursor-pointer items-center text-sm font-semibold">
        Các lần trước ({data.length})
      </summary>
      <ul className="divide-y divide-line">
        {data.map((attempt) => (
          <li key={attempt.id} className="flex gap-3 py-3">
            <ScoreRing score={attempt.score} />
            <div className="min-w-0 text-sm">
              <p className="text-muted">{when(attempt.at)}</p>
              <p className="mt-1 break-words">{attempt.answer}</p>
              <p className="mt-1 text-muted">{attempt.better}</p>
            </div>
          </li>
        ))}
      </ul>
    </details>
  );
}
