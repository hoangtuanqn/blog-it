'use client';

import { TOAST_MS } from '@/config/constants';
import { useEffect, useState } from 'react';

export function Toast() {
  const [msg, setMsg] = useState('');
  const [show, setShow] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    // rê chuột vào thì giữ lại để đọc cho kịp
    if (!show || isHovered) return;
    const timer = setTimeout(() => setShow(false), TOAST_MS);
    return () => clearTimeout(timer);
  }, [show, isHovered, msg]);

  useEffect(() => {
    const on = (e: Event) => {
      setMsg((e as CustomEvent<string>).detail);
      setShow(true);
    };
    window.addEventListener('toast', on);
    return () => window.removeEventListener('toast', on);
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`fixed left-1/2 bottom-24 z-50 -translate-x-1/2 rounded-full bg-fg px-4 py-2 text-sm font-medium text-bg transition-opacity ${show ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
    >
      {msg}
    </div>
  );
}
