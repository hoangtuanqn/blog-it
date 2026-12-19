'use client';

import { Fragment, useLayoutEffect, useRef, useState } from 'react';
import { CommentFormatGuide } from '@/components/post/CommentFormatGuide';
import { EmojiPicker } from '@/components/post/EmojiPicker';
import { ToolbarButton } from '@/components/post/ToolbarButton';
import { COMMENT_NEAR_LIMIT_RATIO } from '@/config/constants';
import { useTextareaFormatting } from '@/hooks/useTextareaFormatting';
import { renderComment } from '@/lib/commentMarkdown';

const EDITOR_MODES = [
  { label: 'Viết', isPreview: false },
  { label: 'Xem trước', isPreview: true },
] as const;

export type TextRange = { start: number; end: number; doubtful?: boolean };

type Props = {
  highlights?: TextRange[];
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  max: number;
  placeholder: string;
  autoFocus?: boolean;
};

export function CommentEditor({ value, onChange, onSubmit, max, placeholder, autoFocus, highlights = [] }: Props) {
  const { textareaRef, wrapSelection, insertAtCursor, prefixLine } = useTextareaFormatting({ value, onChange });
  const [isPreview, setIsPreview] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);

  const backdropRef = useRef<HTMLDivElement>(null);

  // A textarea cannot style part of its text, so an identical transparent copy behind it paints the marks.
  function syncBackdrop() {
    const textarea = textareaRef.current;
    const backdrop = backdropRef.current;
    if (!textarea || !backdrop) return;
    // Global CSS resizes textareas on phones, so copy the real font instead of repeating the classes.
    backdrop.style.font = getComputedStyle(textarea).font;
    backdrop.style.width = `${textarea.clientWidth}px`;
    backdrop.scrollTop = textarea.scrollTop;
  }
  useLayoutEffect(syncBackdrop);

  const makeBold = () => wrapSelection('**', '**', 'đậm');
  const makeItalic = () => wrapSelection('*', '*', 'nghiêng');

  function handleKeyDown(e: React.KeyboardEvent) {
    const hasModifier = e.ctrlKey || e.metaKey;
    if (!hasModifier) return;
    const key = e.key.toLowerCase();
    if (key === 'enter') onSubmit();
    else if (key === 'b') makeBold();
    else if (key === 'i') makeItalic();
    else return;
    e.preventDefault();
  }

  const isOverLimit = value.length > max;
  const isNearLimit = value.length > max * COMMENT_NEAR_LIMIT_RATIO;
  const counterClass = isOverLimit
    ? 'font-semibold text-red-600 dark:text-red-400'
    : isNearLimit
      ? 'text-amber-700 dark:text-amber-400'
      : '';

  return (
    <div className="rounded-xl border border-field bg-bg shadow-sm has-[textarea:focus]:border-accent has-[textarea:focus]:ring-2 has-[textarea:focus]:ring-accent">
      <div className="flex flex-wrap items-center gap-0.5 border-b border-line px-2 py-1.5">
        <div role="tablist" aria-label="Chế độ" className="mr-2 flex rounded-lg bg-card p-0.5 text-sm">
          {EDITOR_MODES.map(({ label, isPreview: modeIsPreview }) => (
            <button
              key={label}
              type="button"
              role="tab"
              aria-selected={isPreview === modeIsPreview}
              onClick={() => setIsPreview(modeIsPreview)}
              className={`rounded-md px-3 py-1 font-medium transition ${isPreview === modeIsPreview ? 'bg-bg text-accent shadow-sm' : 'text-muted hover:text-fg'}`}
            >
              {label}
            </button>
          ))}
        </div>
        {!isPreview && (
          <>
            <ToolbarButton label="In đậm (Ctrl+B)" onClick={makeBold}>
              <path d="M6 4h8a4 4 0 0 1 0 8H6zM6 12h9a4 4 0 0 1 0 8H6z" />
            </ToolbarButton>
            <ToolbarButton label="In nghiêng (Ctrl+I)" onClick={makeItalic}>
              <path d="M19 4h-9M14 20H5M15 4 9 20" />
            </ToolbarButton>
            <span className="mx-1 h-5 w-px bg-line" aria-hidden />
            <ToolbarButton label="Code trong dòng" onClick={() => wrapSelection('`', '`', 'code')}>
              <path d="m16 18 6-6-6-6M8 6l-6 6 6 6" />
            </ToolbarButton>
            <ToolbarButton label="Khối code" onClick={() => wrapSelection('\n```js\n', '\n```\n', '// code')}>
              <rect x="3" y="4" width="18" height="16" rx="2" />
              <path d="m9 10-2 2 2 2M15 10l2 2-2 2" />
            </ToolbarButton>
            <ToolbarButton label="Trích dẫn" onClick={() => prefixLine('> ')}>
              <path d="M3 21c3 0 7-1 7-8V5H4v7h4M14 21c3 0 7-1 7-8V5h-6v7h4" />
            </ToolbarButton>
            <ToolbarButton label="Danh sách" onClick={() => prefixLine('- ')}>
              <path d="M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01" />
            </ToolbarButton>
            <ToolbarButton label="Chèn liên kết" onClick={() => wrapSelection('[', '](https://)', 'văn bản')}>
              <path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1" />
            </ToolbarButton>
            <EmojiPicker onPick={insertAtCursor} />
          </>
        )}
        <button
          type="button"
          onClick={() => setIsHelpOpen(true)}
          aria-label="Hướng dẫn định dạng"
          title="Hướng dẫn định dạng"
          className="ml-auto grid h-7 w-7 place-items-center rounded-full border border-line text-sm font-bold text-muted transition hover:border-accent hover:text-accent"
        >
          ?
        </button>
      </div>
      {isPreview ? (
        <div
          className="cmt min-h-[7.5rem] px-4 py-3 text-sm"
          dangerouslySetInnerHTML={{
            __html: value.trim() ? renderComment(value) : '<p class="text-muted">Chưa có gì để xem trước.</p>',
          }}
        />
      ) : (
        <div className="relative">
          {highlights.length > 0 && (
            <div
              ref={backdropRef}
              aria-hidden
              className="pointer-events-none absolute inset-y-0 left-0 overflow-hidden whitespace-pre-wrap break-words px-4 py-3 text-sm leading-relaxed text-transparent"
            >
              {highlights.map(({ start, end, doubtful }, index) => (
                <Fragment key={start}>
                  {value.slice(highlights[index - 1]?.end ?? 0, start)}
                  <mark className={`rounded-sm text-transparent ${doubtful ? 'bg-amber-500/40' : 'bg-red-500/40'}`}>
                    {value.slice(start, end)}
                  </mark>
                </Fragment>
              ))}
              {value.slice(highlights.at(-1)?.end)}{' '}
            </div>
          )}
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            onScroll={syncBackdrop}
            aria-invalid={highlights.length > 0}
            rows={5}
            autoFocus={autoFocus}
            placeholder={placeholder}
            aria-label="Nội dung bình luận"
            className="cmt-input relative block w-full resize-y bg-transparent px-4 py-3 text-sm leading-relaxed outline-none placeholder:text-muted"
          />
        </div>
      )}
      <div className="flex justify-end px-3 pb-2 text-xs text-muted">
        <span className={counterClass}>
          {value.length}/{max}
        </span>
      </div>
      <CommentFormatGuide isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} />
    </div>
  );
}
