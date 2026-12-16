// Tiến độ đọc dở: localStorage "reading" (không cần đăng nhập). Chỉ dùng ở client.
export type Reading = { slug: string; title: string; url: string; pct: number; t: number };
const KEY = "reading";

export function getReading(): Reading[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
}

/** pct 0..1; dưới 5% coi như chưa đọc, từ 95% coi như đã đọc xong nên bỏ khỏi danh sách. */
export function setProgress(item: Omit<Reading, "t">) {
  const rest = getReading().filter((x) => x.slug !== item.slug);
  const next = item.pct < 0.05 || item.pct >= 0.95 ? rest : [{ ...item, t: Date.now() }, ...rest].slice(0, 5);
  localStorage.setItem(KEY, JSON.stringify(next));
}
