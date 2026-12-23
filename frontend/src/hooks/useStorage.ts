import { useSyncExternalStore } from 'react';

const CHANGE = 'local-storage-change';

function subscribe(notify: () => void) {
  addEventListener(CHANGE, notify);
  addEventListener('storage', notify);
  return () => {
    removeEventListener(CHANGE, notify);
    removeEventListener('storage', notify);
  };
}

/** Đọc và ghi một khóa localStorage, mọi component dùng chung khóa cập nhật cùng lúc. */
export function useStorage(key: string, fallback: string) {
  const value = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(key) ?? fallback,
    () => fallback,
  );
  const write = (next: string) => {
    localStorage.setItem(key, next);
    dispatchEvent(new Event(CHANGE));
  };
  return [value, write] as const;
}

/** Ẩn một thành phần tới mốc thời gian lưu trong localStorage. Server coi như đang ẩn để không chớp. */
export function useSnooze(key: string, ms: number) {
  const hidden = useSyncExternalStore(
    subscribe,
    () => Date.now() < Number(localStorage.getItem(key)),
    () => true,
  );
  const snooze = () => {
    localStorage.setItem(key, String(Date.now() + ms));
    dispatchEvent(new Event(CHANGE));
  };
  return [hidden, snooze] as const;
}
