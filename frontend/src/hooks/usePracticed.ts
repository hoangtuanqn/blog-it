import { useSyncExternalStore } from 'react';
import { STORAGE_KEYS } from '@/config/constants';

const CHANGE = 'practiced-change';
const read = () => localStorage.getItem(STORAGE_KEYS.practiced) ?? '[]';

function subscribe(notify: () => void) {
  addEventListener(CHANGE, notify);
  addEventListener('storage', notify);
  return () => {
    removeEventListener(CHANGE, notify);
    removeEventListener('storage', notify);
  };
}

function parse(raw: string) {
  try {
    const ids: unknown = JSON.parse(raw);
    return new Set(Array.isArray(ids) ? ids.map(Number) : []);
  } catch {
    return new Set<number>();
  }
}

// shortcut: chỉ lưu trên trình duyệt này; đưa vào DB khi người dùng cần đồng bộ nhiều thiết bị
export function usePracticed() {
  const ids = parse(useSyncExternalStore(subscribe, read, () => '[]'));
  const toggle = (id: number) => {
    const next = parse(read());
    if (!next.delete(id)) next.add(id);
    localStorage.setItem(STORAGE_KEYS.practiced, JSON.stringify([...next]));
    dispatchEvent(new Event(CHANGE));
  };
  return { ids, toggle };
}
