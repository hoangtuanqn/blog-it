import type { CardPost, Post } from "./types";

const LABELS: Record<string, string> = { ai: "AI", devops: "DevOps", api: "API" };

/** "backend" -> "Backend", "devops" -> "DevOps" */
export const categoryLabel = (c: string) =>
  LABELS[c.toLowerCase()] ?? c.charAt(0).toUpperCase() + c.slice(1);

export const categoryHref = (c: string) => `/category/${encodeURIComponent(c.toLowerCase())}`;

const TZ = "Asia/Ho_Chi_Minh";
export const fmtDate = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { timeZone: TZ });
export const fmtIsoDate = (iso: string) => new Date(iso).toLocaleDateString("en-CA", { timeZone: TZ });

/** Ảnh trong DB là "assets/x.png" (không có "/") -> "/assets/x.png" */
export const publicPath = (p: string) => (/^(https?:)?\/\//.test(p) || p.startsWith("/") ? p : `/${p}`);

export const postToCard = (p: Post): CardPost => ({
  href: `/${p.slug}`,
  category: categoryLabel(p.category),
  title: p.title,
  desc: p.lede || p.meta_description,
  minutes: p.read_minutes,
  dateLabel: fmtDate(p.created_at),
  dateIso: fmtIsoDate(p.created_at),
  thumb: publicPath(p.thumbnail),
});

const CATEGORY_RGB: Record<string, string> = {
  backend: "0 102 117", database: "52 120 200", devops: "214 120 30", ai: "130 80 200",
  frontend: "20 150 90", architecture: "170 60 110", career: "120 130 20",
};
/** Màu nhận diện chuyên mục, dạng `rgb(r g b)` dùng cho thanh/chấm trái. */
export const categoryColor = (name: string) => `rgb(${CATEGORY_RGB[name.trim().toLowerCase()] ?? "88 106 114"})`;
