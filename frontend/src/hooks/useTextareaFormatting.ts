import { useRef } from 'react';

type Options = { value: string; onChange: (value: string) => void };

export function useTextareaFormatting({ value, onChange }: Options) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  function wrapSelection(before: string, after = before, hint = '') {
    const el = textareaRef.current!;
    const { selectionStart: start, selectionEnd: end } = el;
    const selected = value.slice(start, end) || hint;
    onChange(value.slice(0, start) + before + selected + after + value.slice(end));
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + before.length, start + before.length + selected.length);
    });
  }

  function insertAtCursor(text: string) {
    const el = textareaRef.current!;
    const { selectionStart: start, selectionEnd: end } = el;
    onChange(value.slice(0, start) + text + value.slice(end));
    requestAnimationFrame(() => el.setSelectionRange(start + text.length, start + text.length));
  }

  function prefixLine(prefix: string) {
    const lineBreak = value && !value.endsWith('\n') ? '\n' : '';
    wrapSelection(`${lineBreak}${prefix}`, '', 'nội dung');
  }

  return { textareaRef, wrapSelection, insertAtCursor, prefixLine };
}
