const trimSlash = (url: string) => url.replace(/\/$/, '');

export const API_URL = trimSlash(process.env.API_URL ?? 'http://localhost:4000');
export const API_PROXY_URL = trimSlash(process.env.API_PROXY_URL ?? 'http://localhost:4000');
export const SITE_URL = trimSlash(process.env.SITE_URL ?? 'https://tuanitz.com');
