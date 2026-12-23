import { API_ROUTES } from '@/config/constants';
import { http } from '@/lib/http';

export type CoffeeStatus = { paid: boolean; amount: number | null };

export const saveCoffeeNote = (code: string, note: { name: string; message: string }) =>
  http.put(`${API_ROUTES.coffee}/${code}`, note);

export const fetchCoffeeStatus = async (code: string) =>
  (await http.get<CoffeeStatus>(`${API_ROUTES.coffee}/${code}`)).data;
