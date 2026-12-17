import { useEffect, type RefObject } from 'react';

const TEXT_FIELD_TAGS = /input|textarea|select/i;

export function useSearchShortcut(inputRef: RefObject<HTMLInputElement | null>, isEnabled: boolean) {
  useEffect(() => {
    if (!isEnabled) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const isCtrlK = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k';
      const isSlashOutsideField = e.key === '/' && !TEXT_FIELD_TAGS.test(document.activeElement?.tagName ?? '');
      const isInputVisible = inputRef.current?.offsetParent;
      if ((isCtrlK || isSlashOutsideField) && isInputVisible) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    addEventListener('keydown', onKeyDown);
    return () => removeEventListener('keydown', onKeyDown);
  }, [inputRef, isEnabled]);
}
