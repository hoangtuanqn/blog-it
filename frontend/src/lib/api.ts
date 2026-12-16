import type { Category, Post, PostList, Tag } from "./types";

// Chỉ chạy ở server (Server Component / route handler). Không dùng NEXT_PUBLIC_.
const BASE = process.env.API_URL ?? "http://localhost:4000";

async function get<T>(path: string, revalidate?: number): Promise<T | null> {
  const res = await fetch(`${BASE}/api${path}`, revalidate ? { next: { revalidate } } : { cache: "no-store" });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`API ${path} -> ${res.status}`);
  return res.json() as Promise<T>;
}

/** Danh sách: API chưa chạy thì trả rỗng để trang vẫn dựng được. */
async function list<T>(path: string, empty: T, revalidate?: number): Promise<T> {
  try {
    return (await get<T>(path, revalidate)) ?? empty;
  } catch {
    return empty;
  }
}

export type PostQuery = { category?: string; tag?: string; q?: string; limit?: number; offset?: number };

/** revalidate (giây): dùng cho sitemap/llms.txt để cache; bỏ trống = luôn lấy mới. */
export function getPosts(query: PostQuery = {}, revalidate?: number): Promise<PostList> {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) if (v !== undefined && v !== "") sp.set(k, String(v));
  const qs = sp.toString();
  return list<PostList>(`/posts${qs ? `?${qs}` : ""}`, { items: [], total: 0 }, revalidate);
}

/** null = không có bài (404); throw khi API lỗi/không chạy. */
export const getPost = (slug: string, revalidate?: number) => get<Post>(`/posts/${encodeURIComponent(slug)}`, revalidate);

export const getTags = async () => (await list<{ items: Tag[] }>("/tags", { items: [] })).items;
export const getCategories = async (revalidate?: number) => (await list<{ items: Category[] }>("/categories", { items: [] }, revalidate)).items;
