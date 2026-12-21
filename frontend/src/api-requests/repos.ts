import { API_ROUTES } from '@/config/constants';
import { http } from '@/lib/http';
import type { Repo, RepoList } from '@/lib/types';

export type RepoFilters = { q: string; category: string; sort: string };

export type FoundRepo = Repo & { reason: string };

export const findRepos = async (q: string) =>
  (await http.get<{ items: FoundRepo[]; ai: boolean }>(`${API_ROUTES.repos}/find`, { params: { q } })).data;

export const fetchRepos = async (filters: RepoFilters, page: number) =>
  (await http.get<RepoList>(API_ROUTES.repos, { params: { ...filters, page } })).data;
