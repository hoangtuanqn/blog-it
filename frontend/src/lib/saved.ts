// Bài lưu đọc sau: localStorage "saved", không cần đăng nhập (port từ legacy/site.js). Chỉ dùng ở client.
export type SavedItem = { id: string; title: string; url: string; cat: string };
const KEY = "saved";

export function getSaved(): SavedItem[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
}

export function setSaved(list: SavedItem[]) {
  localStorage.setItem(KEY, JSON.stringify(list));
  window.dispatchEvent(new Event("saved-change"));
}

/** @returns true nếu vừa lưu, false nếu vừa bỏ lưu */
export function toggleSaved(item: SavedItem) {
  const list = getSaved();
  const i = list.findIndex((x) => x.id === item.id);
  if (i >= 0) list.splice(i, 1);
  else list.unshift(item);
  setSaved(list);
  return i < 0;
}
