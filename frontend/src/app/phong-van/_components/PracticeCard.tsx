'use client';

import { useState } from 'react';
import Link from 'next/link';
import { LevelBadge } from './ui';

/** Một lượt phỏng vấn thu nhỏ: được hỏi, tự trả lời, rồi xem đáp án của một câu miễn phí. */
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
    <div className="min-w-0 overflow-hidden rounded-2xl bg-bg text-fg shadow-2xl shadow-black/40">
      <div className="flex items-center justify-between border-b border-line bg-card px-5 py-3 text-sm">
        <span className="flex items-center gap-2 font-semibold">
          <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
          Phỏng vấn thử {setName}
        </span>
        <LevelBadge level={level} />
      </div>
      <div className="space-y-4 p-5">
        <div>
          <p className="text-xs font-semibold text-muted">Người phỏng vấn</p>
          <p className="mt-1.5 rounded-2xl rounded-tl-sm bg-card px-4 py-3 font-display text-lg font-bold leading-snug">
            {title}
          </p>
        </div>
        <div>
          <p className="text-right text-xs font-semibold text-muted">{shown ? 'Đáp án mẫu' : 'Đến lượt bạn'}</p>
          {shown ? (
            <div
              className="reveal article mt-1.5 max-h-52 overflow-y-auto rounded-2xl rounded-tr-sm border border-accent/40 bg-accent/10 px-4 py-3"
              dangerouslySetInnerHTML={{ __html: answerHtml }}
            />
          ) : (
            <p className="mt-1.5 rounded-2xl rounded-tr-sm border-2 border-dashed border-line px-4 py-7 text-center text-sm text-muted">
              Nói thành lời câu trả lời của bạn, rồi mới xem đáp án.
            </p>
          )}
        </div>
        {shown ? (
          <Link
            href={`/phong-van/${path}`}
            className="flex min-h-12 items-center justify-center rounded-xl bg-sun font-bold text-onsun hover:brightness-105"
          >
            Đọc trọn câu này
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => setShown(true)}
            className="min-h-12 w-full rounded-xl bg-sun font-bold text-onsun transition hover:brightness-105"
          >
            Xem đáp án
          </button>
        )}
      </div>
    </div>
  );
}
