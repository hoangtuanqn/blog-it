'use client';

import { useEffect, useState } from 'react';
import { EVENTS } from '@/config/constants';
import { getSaved } from '@/lib/saved';

export function SavedCount() {
  const [n, setN] = useState(0);
  useEffect(() => {
    const read = () => setN(getSaved().length);
    read();
    window.addEventListener(EVENTS.savedChange, read);
    window.addEventListener('storage', read);
    return () => {
      window.removeEventListener(EVENTS.savedChange, read);
      window.removeEventListener('storage', read);
    };
  }, []);
  return (
    <span
      hidden={!n}
      className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-accent px-1 text-[0.625rem] font-bold text-onacc"
    >
      {n}
    </span>
  );
}
