import type { ReactNode } from 'react';

type Props = { strokeWidth?: number; children: ReactNode };

export function LightboxIcon({ strokeWidth = 2.2, children }: Props) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    >
      {children}
    </svg>
  );
}
