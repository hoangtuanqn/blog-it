import { setSavedRemote } from '@/api-requests/me';
import { EVENTS, STORAGE_KEYS } from '@/config/constants';

export type SavedItem = { id: string; title: string; url: string; cat: string };

export function getSaved(): SavedItem[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.saved) || '[]');
  } catch {
    return [];
  }
}

export function setSaved(list: SavedItem[]) {
  localStorage.setItem(STORAGE_KEYS.saved, JSON.stringify(list));
  window.dispatchEvent(new Event(EVENTS.savedChange));
}

function push(id: string, on: boolean) {
  if (localStorage.getItem(STORAGE_KEYS.authed) === '1') setSavedRemote(id, on).catch(() => {});
}

export function removeSaved(id: string) {
  setSaved(getSaved().filter((x) => x.id !== id));
  push(id, false);
}

export function toggleSaved(item: SavedItem) {
  const list = getSaved();
  const i = list.findIndex((x) => x.id === item.id);
  if (i >= 0) list.splice(i, 1);
  else list.unshift(item);
  setSaved(list);
  push(item.id, i < 0);
  return i < 0;
}
