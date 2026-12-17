import { STORAGE_KEYS } from '@/config/constants';
import { useStorage } from './useStorage';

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
  const [raw, save] = useStorage(STORAGE_KEYS.practiced, '[]');
  const ids = parse(raw);
  const toggle = (id: number) => {
    const next = parse(raw);
    if (!next.delete(id)) next.add(id);
    save(JSON.stringify([...next]));
  };
  return { ids, toggle };
}
