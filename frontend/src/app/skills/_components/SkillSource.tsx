'use client';

import { useState, type ReactNode } from 'react';
import { CopyButton } from './PromptList';

type Props = { markdown: string; translation?: ReactNode; note: ReactNode };

const tab =
  'min-h-11 rounded-full border border-line px-4 text-sm font-semibold hover:border-accent aria-pressed:border-accent aria-pressed:text-accent';

export function SkillSource({ markdown, translation, note }: Props) {
  const [original, setOriginal] = useState(!translation);
  return (
    <>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        {translation ? (
          <div role="group" aria-label="Ngôn ngữ" className="flex gap-2">
            <button type="button" aria-pressed={!original} onClick={() => setOriginal(false)} className={tab}>
              Tiếng Việt
            </button>
            <button type="button" aria-pressed={original} onClick={() => setOriginal(true)} className={tab}>
              Bản gốc
            </button>
          </div>
        ) : (
          <p className="min-w-0 flex-1 text-[13px] text-muted">{note}</p>
        )}
        <CopyButton text={markdown} label="Chép toàn bộ SKILL.md bản gốc" />
      </div>
      {translation && <p className="mt-2 text-[13px] text-muted">{note}</p>}
      {original ? (
        // file của người khác: chỉ hiện dạng chữ, không dựng HTML
        <pre
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- vùng cuộn phải tới được bằng bàn phím
          tabIndex={0}
          aria-label="Nội dung SKILL.md"
          className="mt-2 max-h-[32rem] overflow-auto whitespace-pre-wrap break-words rounded-xl border border-line bg-card p-4 font-mono text-xs leading-relaxed"
        >
          {markdown}
        </pre>
      ) : (
        <div
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- như trên
          tabIndex={0}
          role="region"
          aria-label="Bản dịch tiếng Việt"
          className="mt-2 max-h-[32rem] overflow-auto rounded-xl border border-line p-4"
        >
          {translation}
        </div>
      )}
    </>
  );
}
