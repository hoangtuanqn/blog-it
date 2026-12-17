'use client';

import { useState } from 'react';
import Link from 'next/link';
import { LevelBadge } from './ui';

/** Thẻ luyện ở trang đầu: tự trả lời rồi lật xem đáp án của một câu miễn phí. */
export function PracticeCard({
  title,
  level,
  setName,
  path,
  answerHtml,
}: {
  title: string;
  level: string;
  setName: string;
  path: string;
  answerHtml: string;
}) {
  const [shown, setShown] = useState(false);
  return (
    <div className="relative min-w-0">
      <div className="absolute inset-0 translate-x-2 translate-y-3 rounded-3xl bg-accent/25" aria-hidden="true" />
      <div className="relative flex min-h-80 flex-col rounded-3xl border border-line bg-bg p-6 shadow-xl shadow-black/10">
        <div className="flex items-center justify-between gap-3 text-sm text-muted">
          <span>Thử một câu {setName}</span>
          <LevelBadge level={level} />
        </div>
        <p className="mt-4 font-display text-xl font-bold text-pretty">{title}</p>
        {shown ? (
          <>
            <div className="article mt-3 max-h-56 overflow-y-auto" dangerouslySetInnerHTML={{ __html: answerHtml }} />
            <Link
              href={`/phong-van/${path}`}
              className="mt-4 flex min-h-11 items-center justify-center rounded-full bg-accent font-semibold text-onacc hover:opacity-90"
            >
              Đọc trọn đáp án
            </Link>
          </>
        ) : (
          <>
            <p className="mt-3 flex-1 text-muted">Nói thành lời câu trả lời của bạn trước, rồi mới lật thẻ.</p>
            <button
              type="button"
              onClick={() => setShown(true)}
              className="mt-4 min-h-12 rounded-full bg-accent font-semibold text-onacc transition hover:opacity-90"
            >
              Lật xem đáp án
            </button>
          </>
        )}
      </div>
    </div>
  );
}
