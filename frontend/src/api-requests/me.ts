import { API_ROUTES } from '@/config/constants';
import { http } from '@/lib/http';
import type { ForYouResult, MyComment, NotifyState, Post, ReadEntry } from '@/lib/types';

export const fetchForYou = async (limit: number) =>
  (await http.get<ForYouResult>(API_ROUTES.me.forYou, { params: { limit } })).data;

export const trackRead = (slug: string) => http.post(API_ROUTES.me.read, { slug });

export const fetchMyComments = async () => (await http.get<{ items: MyComment[] }>(API_ROUTES.me.comments)).data.items;

export const fetchHistory = async () => (await http.get<{ items: ReadEntry[] }>(API_ROUTES.me.history)).data.items;

export const updateProfile = (name: string) => http.patch(API_ROUTES.me.profile, { name });

export const fetchNotify = async () => (await http.get<NotifyState>(API_ROUTES.me.notify)).data;

export const saveNotify = async (enabled: boolean, topics: string[]) =>
  (await http.put<Omit<NotifyState, 'email'>>(API_ROUTES.me.notify, { enabled, topics })).data;

export const unsubscribeNotify = (token: string) => http.post(API_ROUTES.notifyUnsubscribe, { token });

export const fetchSavedPosts = async () => (await http.get<{ items: Post[] }>(API_ROUTES.me.saved)).data.items;

export const syncSaved = (ids: string[]) => http.post(API_ROUTES.me.savedSync, { ids });

export const setSavedRemote = (id: string, on: boolean) =>
  http.request({ url: API_ROUTES.me.savedItem(id), method: on ? 'PUT' : 'DELETE' });
