import { API_ROUTES } from '@/config/constants';
import { http } from '@/lib/http';
import type { LibraryCard, LibraryList } from '@/lib/types';

export type LibraryFilters = { type: string; q: string; category: string; sort: string };

export type FoundItem = LibraryCard & { reason: string };

export const findLibrary = async (q: string, type: string) =>
  (await http.get<{ items: FoundItem[]; ai: boolean }>(`${API_ROUTES.library}/find`, { params: { q, type } })).data;

export const fetchLibrary = async (filters: LibraryFilters, page: number) =>
  (await http.get<LibraryList>(API_ROUTES.library, { params: { ...filters, page } })).data;
