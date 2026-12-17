'use client';

import { useEffect, useState } from 'react';

export function Toast() {
  const [msg, setMsg] = useState('');
  const [show, setShow] = useState(false);

  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const on = (e: Event) => {
      setMsg((e as CustomEvent<string>).detail);
      setShow(true);
      clearTimeout(t);
      t = setTimeout(() => setShow(false), 1800);
    };
    window.addEventListener('toast', on);
    return () => window.removeEventListener('toast', on);
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      className={`pointer-events-none fixed left-1/2 bottom-24 z-50 -translate-x-1/2 rounded-full bg-fg px-4 py-2 text-sm font-medium text-bg transition-opacity ${show ? 'opacity-100' : 'opacity-0'}`}
    >
      {msg}
    </div>
  );
}
