import { API_ROUTES } from '@/config/constants';
import type { SearchResult } from '@/lib/interview';
import { http } from '@/lib/http';

export const recordQuestionView = (id: number) => http.post(API_ROUTES.interview.view(id));

export const searchQuestions = async (q: string) =>
  (await http.get<SearchResult>(API_ROUTES.interview.search, { params: { q } })).data;

export const fetchRandomQuestion = async (topic: string, set: string) =>
  (await http.get<{ path: string }>(API_ROUTES.interview.random, { params: { topic, set } })).data.path;
