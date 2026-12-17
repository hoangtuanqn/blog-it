import { useEffect, useState } from 'react';
import { SEARCH_DEBOUNCE_MS } from '@/config/constants';

export function useDebounce<T>(value: T, delay = SEARCH_DEBOUNCE_MS) {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return settled;
}
