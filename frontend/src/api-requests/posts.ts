import { API_ROUTES } from '@/config/constants';
import { http } from '@/lib/http';
import type { Post, Tag } from '@/lib/types';

export const fetchTags = async () => (await http.get<{ items: Tag[] }>(API_ROUTES.tags)).data.items;

export type PostSearch = { q?: string; category?: string; tag?: string; limit?: number; offset?: number };

export const searchPosts = async (params: PostSearch) =>
  (await http.get<{ items: Post[]; total: number }>(API_ROUTES.posts.list, { params })).data;

export type FoundPost = Post & { reason: string; heading: string };

export const findPosts = async (q: string, mode?: 'retrieve') =>
  (await http.get<{ items: FoundPost[]; ai: boolean }>(API_ROUTES.posts.find, { params: { q, mode } })).data;

export const fetchPost = async (slug: string) => (await http.get<Post>(API_ROUTES.posts.detail(slug))).data;
