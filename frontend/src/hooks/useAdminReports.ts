import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { dismissReports, fetchReports, setCommentStatus } from '@/api-requests/comments';
import { QUERY_KEYS } from '@/config/constants';

export const useReports = () => useQuery({ queryKey: QUERY_KEYS.adminReports, queryFn: fetchReports });

export function useSetCommentStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: 'visible' | 'hidden' }) => setCommentStatus(id, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.adminReports }),
  });
}

export function useDismissReports() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: dismissReports,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.adminReports }),
  });
}
