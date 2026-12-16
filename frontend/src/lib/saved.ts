// Bài lưu đọc sau: localStorage "saved" (không cần đăng nhập), và đồng bộ lên DB khi đã đăng nhập. Chỉ dùng ở client.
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

// Đã đăng nhập (cờ "authed" do AuthButton đặt) thì mỗi thay đổi cũng ghi lên DB; localStorage vẫn là bản đệm cho giao diện.
function push(id: string, on: boolean) {
  if (localStorage.getItem("authed") === "1") fetch(`/api/me/saved/${encodeURIComponent(id)}`, { method: on ? "PUT" : "DELETE", credentials: "same-origin" }).catch(() => {});
}

export function removeSaved(id: string) {
  setSaved(getSaved().filter((x) => x.id !== id));
  push(id, false);
}

/** @returns true nếu vừa lưu, false nếu vừa bỏ lưu */
export function toggleSaved(item: SavedItem) {
  const list = getSaved();
  const i = list.findIndex((x) => x.id === item.id);
  if (i >= 0) list.splice(i, 1);
  else list.unshift(item);
  setSaved(list);
  push(item.id, i < 0);
  return i < 0;
}
