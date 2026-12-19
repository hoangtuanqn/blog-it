import { API_ROUTES } from '@/config/constants';
import { http } from '@/lib/http';
import type { RepoList } from '@/lib/types';

export type RepoFilters = { q: string; category: string; sort: string };

export const fetchRepos = async (filters: RepoFilters, page: number) =>
  (await http.get<RepoList>(API_ROUTES.repos, { params: { ...filters, page } })).data;
