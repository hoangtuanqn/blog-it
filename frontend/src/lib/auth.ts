import { API_BASE_PATH, API_ROUTES, EVENTS } from '@/config/constants';

export const openLogin = () => window.dispatchEvent(new Event(EVENTS.openLogin));

export const openRegister = () => window.dispatchEvent(new CustomEvent(EVENTS.openLogin, { detail: 'register' }));

export const loginHref = (next: string) => `${API_BASE_PATH}${API_ROUTES.auth.google}?next=${encodeURIComponent(next)}`;

export const githubHref = (next: string) =>
  `${API_BASE_PATH}${API_ROUTES.auth.github}?next=${encodeURIComponent(next)}`;
