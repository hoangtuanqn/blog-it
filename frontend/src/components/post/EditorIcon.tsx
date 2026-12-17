import type { ReactNode } from 'react';

const SVG_PROPS = {
  width: 16,
  height: 16,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

export function EditorIcon({ children }: { children: ReactNode }) {
  return (
    <svg {...SVG_PROPS} aria-hidden>
      {children}
    </svg>
  );
}
