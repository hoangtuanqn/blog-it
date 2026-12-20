import { API_ROUTES } from '@/config/constants';
import { http } from '@/lib/http';
import type { LibraryList } from '@/lib/types';

export type LibraryFilters = { type: string; q: string; category: string; sort: string };

export const fetchLibrary = async (filters: LibraryFilters, page: number) =>
  (await http.get<LibraryList>(API_ROUTES.library, { params: { ...filters, page } })).data;
