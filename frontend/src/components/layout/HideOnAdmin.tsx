'use client';

import { usePathname } from 'next/navigation';

// trang cần tập trung: tự vẽ cả màn hình, không header footer
const FOCUS_PATHS = ['/phong-van/phong-van-thu'];

export function HideOnAdmin({ children, andFocus }: { children: React.ReactNode; andFocus?: boolean }) {
  const path = usePathname();
  return path.startsWith('/admin') || (andFocus && FOCUS_PATHS.includes(path)) ? null : children;
}
