import { API_ROUTES } from '@/config/constants';
import { http } from '@/lib/http';

export const recordQuestionView = (id: number) => http.post(API_ROUTES.interview.view(id));
