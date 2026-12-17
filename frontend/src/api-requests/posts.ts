import { API_ROUTES } from '@/config/constants';
import { http } from '@/lib/http';
import type { Tag } from '@/lib/types';

export const fetchTags = async () => (await http.get<{ items: Tag[] }>(API_ROUTES.tags)).data.items;
