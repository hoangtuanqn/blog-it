import { useMutation, useQuery } from '@tanstack/react-query';
import { fetchMe, logoutRequest } from '@/api-requests/auth';
import { QUERY_KEYS } from '@/config/constants';

export function useMe() {
  const { data, isError } = useQuery({ queryKey: QUERY_KEYS.me, queryFn: fetchMe, retry: false });
  return isError ? null : data;
}

export function useLogout() {
  return useMutation({
    mutationFn: logoutRequest,
    onSettled: () => window.location.reload(),
  });
}
