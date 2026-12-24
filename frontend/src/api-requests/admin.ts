import { API_ROUTES } from '@/config/constants';
import { http } from '@/lib/http';
import type { AdminAd, FbPost, PostInput } from '@/lib/types';

export type ListParams = Record<string, string | number>;

export const adminGet = async <T>(path: string, params?: ListParams) => (await http.get<T>(path, { params })).data;

export type ContentKind = 'post' | 'page';

const CONTENT = {
  post: { list: API_ROUTES.admin.posts, one: API_ROUTES.admin.post, bulk: API_ROUTES.admin.postsBulk },
  page: { list: API_ROUTES.admin.pages, one: API_ROUTES.admin.page, bulk: API_ROUTES.admin.pagesBulk },
};

export const contentPaths = (kind: ContentKind) => CONTENT[kind];

export const saveContent = async ({ id, kind, ...input }: PostInput & { id?: string; kind: ContentKind }) =>
  (
    await (id
      ? http.put<{ id: string }>(CONTENT[kind].one(id), input)
      : http.post<{ id: string }>(CONTENT[kind].list, input))
  ).data;

export type BulkAction = 'draft' | 'trash' | 'restore' | 'delete';

export const bulkContent = ({ kind, ...input }: { kind: ContentKind; ids: string[]; action: BulkAction }) =>
  http.post(CONTENT[kind].bulk, input);

export const adminDelete = (path: string) => http.delete(path);

export const updateFeedback = ({ id, ...body }: { id: number; status: string; adminNote: string }) =>
  http.post(API_ROUTES.admin.feedbackItem(id), body);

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

export type FbPostInput = Pick<FbPost, 'title' | 'mode' | 'body' | 'status'> & {
  id?: number;
  group_name: string;
  post_slug: string;
  first_comment: string;
};

export const saveFbPost = ({ id, ...input }: FbPostInput) =>
  id ? http.put(API_ROUTES.admin.fbPost(id), input) : http.post(API_ROUTES.admin.fbPosts, input);

export const addTag = (name: string) => http.post(API_ROUTES.admin.tags, { name });

export const activateOrder = (code: string) => http.post(API_ROUTES.admin.activateOrder(code), {});
