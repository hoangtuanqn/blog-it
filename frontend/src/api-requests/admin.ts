import { API_ROUTES } from '@/config/constants';
import { http } from '@/lib/http';
import type { AdminAd, AdminPost, PostInput } from '@/lib/types';

export const adminGet = async <T>(path: string) => (await http.get<T>(path)).data;

export const fetchAdminPost = (id: string) => adminGet<AdminPost>(API_ROUTES.admin.post(id));

export const savePost = async ({ id, ...input }: PostInput & { id?: string }) =>
  (
    await (id
      ? http.put<{ id: string }>(API_ROUTES.admin.post(id), input)
      : http.post<{ id: string }>(API_ROUTES.admin.posts, input))
  ).data;

export const adminDelete = (path: string) => http.delete(path);

export const markMessageRead = (id: number) => http.post(API_ROUTES.admin.messageRead(id), {});

export const uploadMedia = async (folder: string, file: File) =>
  (
    await http.post<{ url: string }>(API_ROUTES.admin.media, file, {
      params: { folder, name: file.name },
      headers: { 'Content-Type': file.type },
    })
  ).data.url;

export type AdInput = Omit<AdminAd, 'id' | 'clicks'> & { id?: number };

export const saveAd = ({ id, ...input }: AdInput) =>
  id ? http.put(API_ROUTES.admin.ad(id), input) : http.post(API_ROUTES.admin.ads, input);

export const bulkPosts = (input: { ids: string[]; action: 'draft' | 'delete' }) =>
  http.post(API_ROUTES.admin.postsBulk, input);

export const addTag = (name: string) => http.post(API_ROUTES.admin.tags, { name });
