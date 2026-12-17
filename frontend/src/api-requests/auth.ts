import { API_ROUTES } from '@/config/constants';
import { http } from '@/lib/http';
import type { Credentials, Me } from '@/lib/types';

export const fetchMe = async () => (await http.get<{ user: Me | null }>(API_ROUTES.auth.me)).data.user ?? null;

export const logoutRequest = () => http.post(API_ROUTES.auth.logout);

export const loginRequest = (mode: 'login' | 'register', body: Credentials) => http.post(API_ROUTES.auth[mode], body);

export const verifyEmailRequest = (token: string) => http.post(API_ROUTES.auth.verify, { token });

export const forgotPasswordRequest = (body: unknown) => http.post(API_ROUTES.auth.forgot, body);

export const resetPasswordRequest = (body: unknown) => http.post(API_ROUTES.auth.reset, body);
