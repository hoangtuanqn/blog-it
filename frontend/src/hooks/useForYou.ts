import { useQuery } from '@tanstack/react-query';
import { fetchForYou } from '@/api-requests/me';
import { QUERY_KEYS } from '@/config/constants';

export const useForYou = (limit: number, enabled = true) =>
  useQuery({ queryKey: QUERY_KEYS.forYou(limit), queryFn: () => fetchForYou(limit), enabled });
