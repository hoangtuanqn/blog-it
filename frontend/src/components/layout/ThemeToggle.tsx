'use client';

import { useEffect, useSyncExternalStore } from 'react';

function watchTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ['class'] });
  return () => observer.disconnect();
}

const isDarkTheme = () => document.documentElement.classList.contains('dark');

export function ThemeToggle() {
  const isDark = useSyncExternalStore(watchTheme, isDarkTheme, () => false);
  useEffect(() => {
    const mq = matchMedia('(prefers-color-scheme: dark)');
    const on = () => !localStorage.theme && document.documentElement.classList.toggle('dark', mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  const toggle = () => {
    const dark = document.documentElement.classList.toggle('dark');
    localStorage.theme = dark ? 'dark' : 'light';
  };
  return (
    <button
      id="theme"
      type="button"
      onClick={toggle}
      aria-label="Giao diện tối"
      aria-pressed={isDark}
      title="Đổi giao diện sáng/tối"
      className="ml-auto md:ml-0 w-9 h-9 grid place-items-center rounded-full text-muted hover:text-fg hover:bg-card"
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
    </button>
  );
}
