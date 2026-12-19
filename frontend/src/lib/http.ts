import axios from 'axios';
import { API_BASE_PATH } from '@/config/constants';
import { API_URL } from '@/config/env';

const DEFAULT_ERROR = 'Có lỗi, thử lại sau';

export const http = axios.create({
  baseURL: API_BASE_PATH,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

http.interceptors.response.use(
  (res) => res,
  (err) => {
    const message = axios.isAxiosError(err) ? err.response?.data?.error : undefined;
    const cause = axios.isAxiosError(err) ? err.response?.data : undefined;
    return Promise.reject(new Error(message || DEFAULT_ERROR, { cause }));
  },
);

export const serverHttp = axios.create({
  baseURL: `${API_URL}${API_BASE_PATH}`,
  adapter: 'fetch',
  validateStatus: (status) => (status >= 200 && status < 300) || status === 404,
});
