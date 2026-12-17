import type { ReactNode } from 'react';
import { EditorIcon } from '@/components/post/EditorIcon';

export const TOOLBAR_BUTTON_CLASS =
  'grid h-8 min-w-8 place-items-center rounded-md px-1.5 text-muted transition hover:bg-accent/10 hover:text-accent';

type Props = { label: string; onClick: () => void; children: ReactNode };

export function ToolbarButton({ label, onClick, children }: Props) {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick} className={TOOLBAR_BUTTON_CLASS}>
      <EditorIcon>{children}</EditorIcon>
    </button>
  );
}
