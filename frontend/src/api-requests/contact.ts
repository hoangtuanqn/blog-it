import { API_ROUTES } from '@/config/constants';
import { http } from '@/lib/http';

export type ContactInput = { name: string; email: string; message: string; website: string };

export const sendContact = (input: ContactInput) => http.post(API_ROUTES.contact, input);
