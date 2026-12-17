import { useRef, useState } from 'react';
import { EditorIcon } from '@/components/post/EditorIcon';
import { TOOLBAR_BUTTON_CLASS } from '@/components/post/ToolbarButton';
import { useDismissOnOutsideOrEscape } from '@/hooks/useDismissOnOutsideOrEscape';
import { EMOJI_LIST } from '@/lib/commentMarkdown';

export function EmojiPicker({ onPick }: { onPick: (emoji: string) => void }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  useDismissOnOutsideOrEscape(isOpen, containerRef, () => setIsOpen(false));

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-label="Chèn emoji"
        aria-expanded={isOpen}
        title="Emoji"
        onClick={() => setIsOpen(!isOpen)}
        className={`${TOOLBAR_BUTTON_CLASS} ${isOpen ? 'bg-accent/10 text-accent' : ''}`}
      >
        <EditorIcon>
          <circle cx="12" cy="12" r="9" />
          <path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01" />
        </EditorIcon>
      </button>
      {isOpen && (
        <div className="absolute left-0 z-20 mt-1.5 w-64 rounded-xl border border-line bg-bg p-2 shadow-xl">
          <div className="grid grid-cols-8 gap-0.5" onMouseDown={(e) => e.preventDefault()}>
            {EMOJI_LIST.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => onPick(emoji)}
                className="grid h-8 place-items-center rounded text-lg transition hover:scale-110 hover:bg-accent/10"
              >
                {emoji}
              </button>
            ))}
          </div>
          <div className="mt-2 flex items-center justify-between border-t border-line pt-2 text-xs text-muted">
            <span>Bấm để chèn, chọn được nhiều emoji</span>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="rounded-md bg-accent px-2.5 py-1 font-semibold text-onacc"
            >
              Xong
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
